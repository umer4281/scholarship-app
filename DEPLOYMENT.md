# Deployment Guide

## Overview
This is a full-stack scholarship management application:
- **Frontend**: React 19 + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB (optional, with in-memory fallback)
- **Auth**: JWT + bcrypt with CAPTCHA rate-limiting

## Quick Start (Development)

### Backend
```bash
cd server
npm install
npm run dev  # Starts on http://localhost:5000
```

### Frontend
```bash
cd client
npm install
npm run dev  # Starts on http://localhost:5176 (or next available port)
```

---

## Production Deployment

### 1. Environment Setup

Copy and customize the `.env` file:

**Server** (`server/.env`):
```
ADMIN_USER=wakoumer4@gmail.com
ADMIN_PASS_HASH=$2a$10$oTZF.SemRF5.IEelpUB8Ouv5X2iGT/eFFL8yQGcEEm1aUWZtbuvIC
JWT_SECRET=<generate-a-secure-random-string>
MONGO_URI=<your-mongodb-connection-string>
PORT=5000
```

To generate a secure JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. MongoDB Setup (Optional)

If using MongoDB, set up a database at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas):
1. Create a free cluster
2. Create a user with a strong password
3. Whitelist your IP
4. Copy the connection string: `mongodb+srv://user:pass@cluster.mongodb.net/skatching?retryWrites=true&w=majority`
5. Set `MONGO_URI` in `server/.env`

Without MongoDB, the app uses in-memory data (useful for testing).

### 3. Frontend Build

```bash
cd client
npm run build
```

Output: `client/dist/` folder (ready for static hosting)

### 4. Backend Deployment

#### Option A: Heroku
```bash
cd server
heroku create <app-name>
heroku config:set MONGO_URI="<your-connection-string>"
heroku config:set JWT_SECRET="<your-secret>"
git push heroku main
```

#### Option B: DigitalOcean / AWS EC2
1. SSH into your server
2. Clone the repo
3. Install Node.js
4. Set up environment variables
5. Run: `npm install && npm start`

#### Option C: Railway / Render (Recommended for simplicity)
1. Push code to GitHub
2. Connect repo to Railway/Render
3. Set environment variables in dashboard
4. Deploy automatically

### 5. Frontend Deployment

#### Option A: Vercel (Recommended)
```bash
cd client
npm install -g vercel
vercel
```
Follow prompts to deploy.

#### Option B: Netlify
1. Connect GitHub repo
2. Build command: `npm run build`
3. Publish directory: `dist`

#### Option C: Static Hosting (AWS S3, Cloudflare Pages, etc.)
```bash
cd client
npm run build
# Upload `dist/` folder contents to your static host
```

### 6. Connecting Frontend to Backend

After deploying the backend, update the frontend API base URL:

**For Vercel/Netlify**: Add environment variable
```
VITE_API_URL=https://your-backend-url.com
```

**For local frontend**: Update `client/vite.config.js` proxy target during development.

---

## API Endpoints

### Public Endpoints
- `GET /api/scholarships` — List all scholarships
- `GET /api/scholarships/:id` — Get scholarship detail
- `POST /api/scholarships/:id/apply` — Submit application

### Admin Endpoints (requires JWT token)
- `POST /api/auth/login` — Login and get JWT token
- `GET /api/applications` — View all applications
- `POST /api/seed` — Seed database with sample data (protected)
- `POST /api/auth/reset-attempts` — Reset login attempts for an IP (protected)

---

## Admin Login Credentials

```
Email: wakoumer4@gmail.com
Password: Umerw@123456
```

### Admin Dashboard Features
- View all scholarship applications
- Login with CAPTCHA protection (after 3 failed attempts)
- Sign out

---

## Security Notes

✅ **Implemented**:
- JWT authentication with 2-hour expiration
- Bcrypt password hashing (never stores plaintext)
- IP-based rate-limiting (5 requests per 15 minutes)
- CAPTCHA token system after 3 failed attempts
- Detailed logging of all auth attempts
- CORS configuration

⚠️ **For Production**:
- Store `JWT_SECRET` in a secrets manager (not in `.env`)
- Use HTTPS only
- Enable MongoDB password authentication
- Set strong `ADMIN_PASS_HASH` (regenerate with your password)
- Consider adding email verification for admin recovery
- Rotate `JWT_SECRET` periodically
- Set up monitoring/alerting for failed login attempts

---

## Troubleshooting

### "Cannot connect to MongoDB"
- Check `MONGO_URI` connection string
- Ensure IP is whitelisted in MongoDB Atlas
- Verify credentials

### "Invalid credentials" at first login
- Restart backend to clear in-memory rate-limit state
- Check `ADMIN_USER` and `ADMIN_PASS_HASH` in `.env`
- Ensure you're using the correct email/password

### Frontend can't reach backend
- Check backend URL in Vite proxy config
- Ensure backend is running
- Check CORS headers (should allow frontend origin)

### "Too many login attempts"
- Wait 15 minutes or restart backend
- Or use admin endpoint: `POST /api/auth/reset-attempts` with token

---

## Monitoring & Logs

Backend logs include:
- `[AUTH] SUCCESS` — Successful login
- `[AUTH] FAILED` — Failed login attempt
- `[ALERT]` — Security alerts (e.g., IP exceeded attempts)
- MongoDB connection status

For production, consider integrating:
- Datadog / New Relic (monitoring)
- LogRocket / Sentry (error tracking)
- ELK Stack (log aggregation)

---

## Support

For issues:
1. Check server logs: `npm run dev` output
2. Check browser console (F12)
3. Review `.env` configuration
4. Verify MongoDB connection (if using)

---

**Last Updated**: 2026-06-21
**Status**: Production Ready
