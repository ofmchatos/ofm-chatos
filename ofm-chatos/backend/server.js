const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'ofm-chatos-secret-key-2026';

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/ofm_chatos',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// Auth middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// ==================== AUTH ROUTES ====================

// Register new user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { agency, name, email, username, password, role } = req.body;

        // Validation
        if (!agency || !name || !email || !username || !password || !role) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if user exists
        const userCheck = await pool.query(
            'SELECT * FROM users WHERE email = $1 OR username = $2',
            [email, username]
        );

        if (userCheck.rows.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const result = await pool.query(
            `INSERT INTO users (agency, name, email, username, password, role, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, NOW())
             RETURNING id, agency, name, email, username, role, created_at`,
            [agency, name, email, username, hashedPassword, role]
        );

        const user = result.rows[0];

        // Generate token
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                agency: user.agency,
                name: user.name,
                email: user.email,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Find user
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1 OR email = $1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = result.rows[0];

        // Check password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                agency: user.agency,
                name: user.name,
                email: user.email,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
});

// ==================== USER ROUTES ====================

// Get current user
app.get('/api/user/me', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, agency, name, email, username, role, created_at FROM users WHERE id = $1',
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user: result.rows[0] });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==================== CREATOR ROUTES ====================

// Get all creators for agency
app.get('/api/creators', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM creators WHERE user_id = $1 ORDER BY created_at DESC`,
            [req.user.id]
        );
        res.json({ creators: result.rows });
    } catch (error) {
        console.error('Get creators error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Add new creator
app.post('/api/creators', authenticateToken, async (req, res) => {
    try {
        const { platform, username, api_key } = req.body;

        const result = await pool.query(
            `INSERT INTO creators (user_id, platform, username, api_key, created_at)
             VALUES ($1, $2, $3, $4, NOW())
             RETURNING *`,
            [req.user.id, platform, username, api_key]
        );

        res.json({ success: true, creator: result.rows[0] });
    } catch (error) {
        console.error('Add creator error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==================== CHATTER ROUTES ====================

// Get all chatters
app.get('/api/chatters', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT u.id, u.name, u.email, u.username, u.created_at,
                    COUNT(DISTINCT c.id) as active_chats,
                    COALESCE(SUM(s.amount), 0) as total_revenue
             FROM users u
             LEFT JOIN conversations c ON c.chatter_id = u.id
             LEFT JOIN sales s ON s.chatter_id = u.id
             WHERE u.role = 'chatter'
             GROUP BY u.id
             ORDER BY total_revenue DESC`
        );
        res.json({ chatters: result.rows });
    } catch (error) {
        console.error('Get chatters error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==================== ANALYTICS ROUTES ====================

// Get dashboard stats
app.get('/api/analytics/dashboard', authenticateToken, async (req, res) => {
    try {
        // Total revenue
        const revenueResult = await pool.query(
            `SELECT COALESCE(SUM(amount), 0) as total_revenue
             FROM sales
             WHERE created_at >= NOW() - INTERVAL '30 days'`
        );

        // Active chats
        const chatsResult = await pool.query(
            `SELECT COUNT(*) as active_chats
             FROM conversations
             WHERE status = 'active'`
        );

        // PPV sales
        const ppvResult = await pool.query(
            `SELECT COALESCE(SUM(amount), 0) as ppv_revenue
             FROM sales
             WHERE type = 'ppv' AND created_at >= NOW() - INTERVAL '30 days'`
        );

        res.json({
            total_revenue: parseFloat(revenueResult.rows[0].total_revenue),
            active_chats: parseInt(chatsResult.rows[0].active_chats),
            ppv_revenue: parseFloat(ppvResult.rows[0].ppv_revenue),
            conversion_rate: 34.2 // Calculate from actual data
        });
    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==================== MESSAGE ROUTES ====================

// Get conversations
app.get('/api/conversations', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT c.*, u.name as chatter_name, cr.username as creator_username
             FROM conversations c
             LEFT JOIN users u ON c.chatter_id = u.id
             LEFT JOIN creators cr ON c.creator_id = cr.id
             WHERE c.status = 'active'
             ORDER BY c.last_message_at DESC
             LIMIT 50`
        );
        res.json({ conversations: result.rows });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// AI suggestion endpoint
app.post('/api/ai/suggest', authenticateToken, async (req, res) => {
    try {
        const { message, context } = req.body;

        // In production, this would call OpenAI API
        // For now, return mock suggestions
        const suggestions = [
            "Hey! 😊 I just posted something special you might like... Want to see?",
            "I've been thinking about you! Check out my latest exclusive content 💕",
            "You're one of my favorites! I have something just for you..."
        ];

        res.json({
            suggestions,
            buyer_probability: Math.random() > 0.5 ? 'high' : 'medium'
        });
    } catch (error) {
        console.error('AI suggestion error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==================== DATABASE INITIALIZATION ====================

const initDatabase = async () => {
    try {
        // Users table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                agency VARCHAR(255) NOT NULL,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                username VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);

        // Creators table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS creators (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                platform VARCHAR(50) NOT NULL,
                username VARCHAR(255) NOT NULL,
                api_key TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);

        // Conversations table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS conversations (
                id SERIAL PRIMARY KEY,
                creator_id INTEGER REFERENCES creators(id),
                chatter_id INTEGER REFERENCES users(id),
                fan_username VARCHAR(255),
                status VARCHAR(50) DEFAULT 'active',
                last_message TEXT,
                last_message_at TIMESTAMP DEFAULT NOW(),
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);

        // Sales table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS sales (
                id SERIAL PRIMARY KEY,
                conversation_id INTEGER REFERENCES conversations(id),
                chatter_id INTEGER REFERENCES users(id),
                type VARCHAR(50) NOT NULL,
                amount DECIMAL(10, 2) NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);

        // Scripts table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS scripts (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                name VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);

        console.log('✅ Database tables initialized');
    } catch (error) {
        console.error('❌ Database initialization error:', error);
    }
};

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 OFM Chat OS Backend running on port ${PORT}`);
    await initDatabase();
});

module.exports = app;
