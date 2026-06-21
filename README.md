# Skatching Scholarships Platform

A full-stack scholarship management application with admin authentication and CAPTCHA protection.

## 🚀 Features

- **Browse Scholarships** — Public list with details and application form
- **Apply for Scholarships** — Submit applications with name, email, and essay
- **Admin Dashboard** — Secure login to view all applications
- **Security** — JWT authentication, bcrypt password hashing, IP-based rate-limiting, CAPTCHA
- **Database** — MongoDB integration with in-memory fallback

## 📁 Project Structure

```
.
├── client/              # React frontend (Vite)
│   ├── src/
│   │   ├── pages/       # Admin login, dashboard, scholarship detail, apply form
│   │   ├── App.jsx      # Main router
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── server/              # Express backend
│   ├── index.js         # Main server
│   ├── models/          # Mongoose schemas
│   ├── package.json
│   └── .env             # Environment variables
├── DEPLOYMENT.md        # Detailed deployment guide
└── README.md            # This file
```

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, React Router DOM
- **Backend**: Node.js, Express, Mongoose
- **Database**: MongoDB (optional)
- **Auth**: JWT, bcryptjs, express-rate-limit
- **Hosting**: Vercel (frontend), Railway (backend)

## 📋 Prerequisites

- Node.js 16+ and npm
- GitHub account
- Vercel account (free)
- Railway account (free)
- MongoDB Atlas account (optional, app works without it)

## 🏃 Quick Start (Local Development)

### Backend
```bash
cd server
npm install
cp .env.example .env  # Configure if needed
npm run dev           # Runs on http://localhost:5000
```

### Frontend
```bash
cd client
npm install
npm run dev           # Runs on http://localhost:5176 (or next available port)
```

## 🚢 Deployment (Vercel + Railway)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/skatching.git
git push -u origin main
```

### Step 2: Deploy Backend (Railway)
1. Go to [railway.app](https://railway.app)
2. Sign up / Log in
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repo
5. Add environment variables:
   - `ADMIN_USER`: wakoumer4@gmail.com
   - `ADMIN_PASS_HASH`: $2a$10$oTZF.SemRF5.IEelpUB8Ouv5X2iGT/eFFL8yQGcEEm1aUWZtbuvIC
   - `JWT_SECRET`: (generate a random string)
   - `MONGO_URI`: (optional)
   - `PORT`: 5000
6. Set root directory: `server`
7. Deploy!

### Step 3: Deploy Frontend (Vercel)
1. Go to [vercel.com](https://vercel.com)
2. Sign up / Log in
3. Click "New Project" → Import from GitHub
4. Select your repo
5. Configure:
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
6. Add environment variable:
   - `VITE_API_URL`: (Your Railway backend URL, e.g., `https://your-app.railway.app`)
7. Deploy!

### Step 4: Update Frontend to Use Backend URL
Edit `client/vite.config.js`:
```javascript
server: {
  proxy: {
    '/api': {
      target: process.env.VITE_API_URL || 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
    },
  },
}
```

## 👨‍💼 Admin Login

**Email**: wakoumer4@gmail.com  
**Password**: Umerw@123456

Security features:
- Rate-limited to 5 attempts per 15 minutes
- CAPTCHA required after 3 failed attempts
- JWT expires after 2 hours

## 📚 API Endpoints

### Public
- `GET /api/scholarships` — List all scholarships
- `GET /api/scholarships/:id` — Get scholarship detail
- `POST /api/scholarships/:id/apply` — Submit application

### Admin (JWT required)
- `POST /api/auth/login` — Get JWT token
- `GET /api/applications` — View all applications
- `POST /api/seed` — Populate database (protected)

## 📖 Full Documentation

See [DEPLOYMENT.md](DEPLOYMENT.md) for:
- Detailed deployment guide
- MongoDB setup
- Environment variables
- Troubleshooting
- Security best practices

## 🤝 Support

For issues, check:
1. Server logs in Railway dashboard
2. Browser console (F12)
3. DEPLOYMENT.md troubleshooting section

---

**Status**: Production Ready ✅  
**Last Updated**: 2026-06-21
