# 🚀 DEPLOYMENT GUIDE - www.ofmchatos.com

## Quick Deploy to Production (Fastest Method)

### **Step 1: Frontend - Deploy to Vercel**

1. **Push code to GitHub:**
```bash
cd ofm-chatos
git init
git add .
git commit -m "Initial OFM Chat OS"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

2. **Deploy to Vercel:**
   - Go to https://vercel.com
   - Import your GitHub repository
   - Root directory: `frontend`
   - Click "Deploy"
   - Your site will be live at: `your-project.vercel.app`

3. **Add custom domain (www.ofmchatos.com):**
   - Go to Project Settings → Domains
   - Add: `ofmchatos.com` and `www.ofmchatos.com`
   - Follow DNS instructions from Vercel
   
   **DNS Records to add at your domain registrar:**
   ```
   Type: A
   Name: @
   Value: 76.76.21.21
   
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

### **Step 2: Backend - Deploy to Railway**

1. **Go to Railway.app**
   - Sign up/login at https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select `backend` folder

2. **Add PostgreSQL Database:**
   - In your project, click "New"
   - Select "Database" → "PostgreSQL"
   - Railway will auto-create the database

3. **Set Environment Variables:**
   Click on your backend service → Variables:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   JWT_SECRET=your-super-secret-key-here-change-this
   PORT=3000
   NODE_ENV=production
   FRONTEND_URL=https://www.ofmchatos.com
   ```

4. **Generate Railway Domain:**
   - Settings → Generate Domain
   - You'll get: `your-app.railway.app`

5. **Optional - Custom API subdomain:**
   - Buy/configure: `api.ofmchatos.com`
   - Add CNAME: `your-app.railway.app`

### **Step 3: Update Frontend API URLs**

Edit `frontend/login.html` and `frontend/dashboard.html`:

```javascript
// Change from:
const API_URL = 'http://localhost:3000';

// To:
const API_URL = 'https://your-app.railway.app';
// Or: 'https://api.ofmchatos.com'
```

Push changes to GitHub - Vercel will auto-deploy.

---

## Alternative: VPS Deployment (DigitalOcean/Vultr)

### **1. Create VPS Server**
- DigitalOcean Droplet: $6/month Ubuntu 22.04
- 2GB RAM minimum
- SSH into server

### **2. Install Requirements**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

### **3. Setup Database**
```bash
sudo -u postgres psql
CREATE DATABASE ofm_chatos;
CREATE USER ofmuser WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE ofm_chatos TO ofmuser;
\q
```

### **4. Deploy Application**
```bash
# Clone repository
cd /var/www
git clone YOUR_GITHUB_REPO
cd ofm-chatos

# Backend setup
cd backend
npm install
cp .env.example .env
nano .env  # Edit with your credentials

# Start with PM2
pm2 start server.js --name ofm-chatos-backend
pm2 save
pm2 startup
```

### **5. Configure Nginx**
```bash
sudo nano /etc/nginx/sites-available/ofmchatos.com
```

```nginx
server {
    listen 80;
    server_name ofmchatos.com www.ofmchatos.com;

    # Frontend
    root /var/www/ofm-chatos/frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/ofmchatos.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### **6. Setup SSL (HTTPS)**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d ofmchatos.com -d www.ofmchatos.com
```

### **7. Domain DNS Configuration**
Point your domain to VPS IP:
```
Type: A
Name: @
Value: YOUR_VPS_IP

Type: A
Name: www
Value: YOUR_VPS_IP
```

---

## Docker Deployment

### **1. Install Docker**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo apt install docker-compose
```

### **2. Deploy**
```bash
cd ofm-chatos
docker-compose up -d
```

### **3. View logs**
```bash
docker-compose logs -f
```

---

## Post-Deployment Checklist

- [ ] Frontend loads at www.ofmchatos.com
- [ ] Login page works
- [ ] Can create new account
- [ ] Dashboard loads after login
- [ ] API endpoints responding
- [ ] SSL certificate active (HTTPS)
- [ ] Database connected
- [ ] No console errors

---

## Monitoring & Maintenance

### **Check Backend Status:**
```bash
pm2 status
pm2 logs ofm-chatos-backend
```

### **Database Backup:**
```bash
pg_dump ofm_chatos > backup_$(date +%Y%m%d).sql
```

### **Update Application:**
```bash
cd /var/www/ofm-chatos
git pull
cd backend
npm install
pm2 restart ofm-chatos-backend
```

---

## Troubleshooting

**Issue: Site not loading**
- Check Nginx: `sudo systemctl status nginx`
- Check backend: `pm2 logs`

**Issue: Database connection error**
- Verify DATABASE_URL in .env
- Test connection: `psql -h localhost -U ofmuser -d ofm_chatos`

**Issue: 502 Bad Gateway**
- Backend not running: `pm2 restart ofm-chatos-backend`
- Check port 3000: `netstat -tulpn | grep 3000`

---

## 🎉 YOU'RE LIVE!

Your OFM Chat OS platform is now accessible at:
**https://www.ofmchatos.com**

Time to dominate the OFM space! 🚀
