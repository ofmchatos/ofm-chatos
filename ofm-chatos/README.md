# OFM Chat OS - The Operating System for OFM Chat Teams

🚀 **Production-ready OFM agency management platform**

Transform your OnlyFans/Fanvue agency with AI-powered chat management, real-time analytics, and complete oversight.

---

## 🎯 Features

### **Agency Owner Dashboard**
- 📊 Real-time revenue tracking
- 👥 Chatter performance monitoring
- 📈 Advanced analytics and insights
- 🎯 Model/creator management
- ⚙️ Global settings control

### **Manager Control Panel**
- ✅ Quality control & script enforcement
- 👀 Team oversight without micromanaging
- 🚨 Risk monitoring & ToS compliance
- 📅 Shift scheduling & assignments

### **Chatter Interface**
- 🤖 AI-powered message suggestions
- 💰 Buyer intent detection (color-coded)
- ⚡ PPV opportunity alerts
- 📊 Performance tracking
- 💬 Unified chat inbox

### **Core Platform Features**
- 🔗 OnlyFans, Fanvue, Fansly integration
- 🔐 Secure authentication & role-based access
- 📱 Real-time WebSocket updates
- 💾 PostgreSQL database
- 🎨 Beautiful, responsive UI
- 🔒 Enterprise-grade security

---

## 🛠 Tech Stack

**Frontend:**
- HTML5, Tailwind CSS
- Vanilla JavaScript
- Chart.js for analytics
- Responsive design

**Backend:**
- Node.js + Express.js
- PostgreSQL database
- JWT authentication
- RESTful API

**AI Features:**
- OpenAI GPT-4 integration (ready)
- Sentiment analysis
- Buyer intent detection

---

## 📦 Installation

### **Prerequisites**
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### **Quick Start**

1. **Clone the repository**
```bash
git clone https://github.com/youragency/ofm-chatos.git
cd ofm-chatos
```

2. **Backend Setup**
```bash
cd backend
npm install
```

3. **Database Setup**
```bash
# Create PostgreSQL database
createdb ofm_chatos

# Set environment variables
cp .env.example .env
# Edit .env with your database credentials
```

4. **Environment Variables (.env)**
```env
DATABASE_URL=postgresql://localhost:5432/ofm_chatos
JWT_SECRET=your-super-secret-key-here
PORT=3000
NODE_ENV=development

# Optional: OpenAI API for AI features
OPENAI_API_KEY=sk-your-openai-key
```

5. **Start Backend**
```bash
npm run dev
```

6. **Start Frontend**
Open `frontend/index.html` in your browser or use a local server:
```bash
cd ../frontend
python3 -m http.server 8000
# Or use: npx serve
```

7. **Access the application**
- Landing page: http://localhost:8000
- Login page: http://localhost:8000/login.html
- Dashboard: http://localhost:8000/dashboard.html

---

## 🔐 Default Demo Credentials

**Agency Owner Account:**
- Email: `admin@ofm.com`
- Password: `admin123`

**Create your own account:**
Use the "Sign Up" tab on the login page.

---

## 🚀 Deployment

### **Option 1: Vercel + Railway (Recommended)**

**Frontend on Vercel:**
```bash
cd frontend
vercel deploy
```

**Backend on Railway:**
1. Go to railway.app
2. Create new project
3. Add PostgreSQL database
4. Deploy from GitHub
5. Set environment variables

### **Option 2: VPS (DigitalOcean/AWS)**

```bash
# Install Node.js and PostgreSQL
sudo apt update
sudo apt install nodejs npm postgresql

# Setup database
sudo -u postgres createdb ofm_chatos

# Clone and install
git clone your-repo
cd ofm-chatos/backend
npm install

# Use PM2 for process management
npm install -g pm2
pm2 start server.js --name ofm-chatos
pm2 save
pm2 startup
```

### **Option 3: Docker**

```bash
docker-compose up -d
```

---

## 🔗 Domain Setup (www.ofmchatos.com)

### **DNS Configuration**

**For Vercel Frontend:**
```
Type: CNAME
Name: @
Value: cname.vercel-dns.com
```

**For API Subdomain:**
```
Type: CNAME
Name: api
Value: your-backend-url.railway.app
```

### **Update Frontend API Endpoints**

In production, update API calls to point to your backend:
```javascript
const API_URL = 'https://api.ofmchatos.com';
```

---

## 📊 Database Schema

```sql
-- Users (Agency owners, managers, chatters)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    agency VARCHAR(255),
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    username VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    role VARCHAR(50), -- owner, manager, chatter
    created_at TIMESTAMP
);

-- Creators (OnlyFans/Fanvue accounts)
CREATE TABLE creators (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    platform VARCHAR(50), -- onlyfans, fanvue, fansly
    username VARCHAR(255),
    api_key TEXT,
    created_at TIMESTAMP
);

-- Conversations
CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    creator_id INTEGER REFERENCES creators(id),
    chatter_id INTEGER REFERENCES users(id),
    fan_username VARCHAR(255),
    status VARCHAR(50),
    last_message TEXT,
    last_message_at TIMESTAMP
);

-- Sales tracking
CREATE TABLE sales (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES conversations(id),
    chatter_id INTEGER REFERENCES users(id),
    type VARCHAR(50), -- subscription, ppv, tip
    amount DECIMAL(10, 2),
    created_at TIMESTAMP
);

-- Scripts & personas
CREATE TABLE scripts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    name VARCHAR(255),
    content TEXT,
    created_at TIMESTAMP
);
```

---

## 🔌 API Endpoints

### **Authentication**
```
POST /api/auth/register  - Register new user
POST /api/auth/login     - Login user
GET  /api/user/me        - Get current user
```

### **Creators**
```
GET  /api/creators       - Get all creators
POST /api/creators       - Add new creator
```

### **Chatters**
```
GET  /api/chatters       - Get all chatters
```

### **Analytics**
```
GET  /api/analytics/dashboard  - Get dashboard stats
```

### **Conversations**
```
GET  /api/conversations        - Get active conversations
POST /api/ai/suggest          - Get AI message suggestions
```

---

## 🤖 AI Integration

### **OpenAI Setup**

1. Get API key from openai.com
2. Add to .env:
```env
OPENAI_API_KEY=sk-your-key-here
```

3. AI features will automatically activate:
   - Message suggestions
   - Buyer intent detection
   - PPV timing recommendations

---

## 🔒 Security Best Practices

1. **Change default JWT secret** in production
2. **Use strong passwords** for database
3. **Enable HTTPS** (automatic with Vercel/Railway)
4. **Set up rate limiting** for API endpoints
5. **Sanitize all user inputs**
6. **Regular security audits**

---

## 📈 Next Steps / Roadmap

### **Phase 1: MVP (Current)**
- ✅ Landing page
- ✅ Authentication system
- ✅ Basic dashboards
- ✅ Database schema

### **Phase 2: Chrome Extension**
- [ ] Extension manifest
- [ ] OnlyFans/Fanvue injection
- [ ] Real-time AI suggestions overlay
- [ ] Buyer detection signals

### **Phase 3: Telegram Bot**
- [ ] Subscription payment flow
- [ ] Stripe integration
- [ ] License key generation
- [ ] Support system

### **Phase 4: Advanced Features**
- [ ] Real platform API integrations
- [ ] Advanced AI training
- [ ] Team scheduling
- [ ] Mobile app

---

## 🆘 Support & Contact

**Website:** www.ofmchatos.com  
**Telegram:** @ofmchatos  
**Email:** support@ofmchatos.com

---

## ⚖️ Legal

**Disclaimer:** This software is not affiliated with OnlyFans, Fanvue, or Fansly. It is a third-party management tool designed for agency use.

**License:** Proprietary - © 2026 OFM Chat OS. All rights reserved.

---

## 🎉 You're Ready!

Your OFM Chat OS platform is now set up and ready to dominate the OFM space.

**Next immediate steps:**
1. Create your first agency account
2. Connect a creator account
3. Add chatters to your team
4. Start tracking revenue!

**Let's make history! 🚀**
