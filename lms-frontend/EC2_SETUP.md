# EC2 + Nginx Deployment Guide

## First-Time EC2 Setup (Run Once)

### 1. Launch EC2 Instance
```bash
# Recommended: Ubuntu 24.04 LTS, t3.small or t3.medium
# Security Group Inbound Rules:
#   - SSH (22) from your IP
#   - HTTP (80) from anywhere
#   - HTTPS (443) from anywhere
#   - Custom TCP (5000) from anywhere (backend API)
```

### 2. SSH into EC2
```bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

### 3. Install Dependencies
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 22 (for backend)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally (for backend)
sudo npm install -g pm2

# Install Nginx (for frontend)
sudo apt install -y nginx

# Install Certbot for SSL
sudo apt install -y certbot python3-certbot-nginx

# Verify
node -v && npm -v && pm2 -v && nginx -v
```

### 4. Setup Frontend Directory
```bash
sudo mkdir -p /var/www/learnhub/dist
sudo chown -R ubuntu:ubuntu /var/www/learnhub
```

### 5. Setup Backend Directory
```bash
mkdir -p ~/learnhub-backend
cd ~/learnhub-backend
git clone YOUR_REPO_URL .
npm ci --omit=dev
npm run build
```

### 6. Configure Nginx

```bash
# Copy the Nginx config from this repo
sudo cp nginx/learnhub.conf /etc/nginx/sites-available/learnhub

# Edit to match your domain
sudo nano /etc/nginx/sites-available/learnhub
# Change: server_name learnhub.com → your-domain.com

# Enable the site
sudo ln -sf /etc/nginx/sites-available/learnhub /etc/nginx/sites-enabled/

# Remove default site
sudo rm -f /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Reload
sudo systemctl reload nginx
```

### 7. Setup SSL (HTTPS)
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
# Follow prompts → auto-configures Nginx for HTTPS
# Auto-renewal is set up by default
```

### 8. Start Backend with PM2
```bash
cd ~/learnhub-backend
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup   # Follow the output command
```

### 9. Deploy Frontend Build
```bash
# From your local machine:
npm run build
rsync -avz dist/ ubuntu@your-ec2:/var/www/learnhub/dist/
```

## Verify Everything Works

```bash
# On the EC2 instance:

# Backend health
curl http://localhost:5000/api/health

# Frontend served by Nginx
curl http://localhost/

# API proxied through Nginx
curl http://localhost/api/v1/courses

# PM2 status
pm2 list

# Nginx status
sudo systemctl status nginx
```

## Directory Structure on EC2

```
/home/ubuntu/
└── learnhub-backend/          ← Backend code + PM2
    ├── dist/                   ← Compiled JS
    ├── ecosystem.config.js
    ├── uploads/
    └── logs/

/var/www/learnhub/
└── dist/                       ← Frontend build (served by Nginx)
    ├── index.html
    └── assets/
        ├── index-abc123.js
        └── index-def456.css

/etc/nginx/
├── sites-available/
│   └── learnhub               ← Our Nginx config
└── sites-enabled/
    └── learnhub → ../sites-available/learnhub
```

## Common Operations

```bash
# Redeploy frontend (from local)
npm run build && rsync -avz dist/ ubuntu@ec2:/var/www/learnhub/dist/

# Redeploy backend (on EC2)
cd ~/learnhub-backend && git pull && npm ci --omit=dev && npm run build && pm2 reload ecosystem.config.js --env production

# View backend logs
pm2 logs learnhub-api

# View Nginx access logs
sudo tail -f /var/log/nginx/access.log

# View Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx

# Renew SSL certificate
sudo certbot renew --dry-run
```
