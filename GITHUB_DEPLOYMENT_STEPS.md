# GitHub & Deployment Setup Guide

Follow these steps to deploy your Skatching app using Vercel + Railway.

## Phase 1: GitHub Setup

### Step 1: Create a GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Enter repository name: `skatching` (or your choice)
3. Description: `Skatching - Scholarship Management Platform`
4. Choose Public (for easier deployment)
5. Click **Create repository**
6. **Copy the SSH or HTTPS URL** (you'll need it next)

### Step 2: Initialize Git & Push to GitHub

Run these commands in your project root (`c:\Users\UMER PC\study React`):

```bash
# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Full-stack scholarship platform"

# Rename branch to main (if needed)
git branch -M main

# Add remote (replace URL with your repo)
git remote add origin https://github.com/YOUR_USERNAME/skatching.git

# Push to GitHub
git push -u origin main
```

**After this step**: Your code is on GitHub! ✅

---

## Phase 2: Backend Deployment (Railway)

### Step 1: Create Railway Account

1. Go to [railway.app](https://railway.app)
2. Click **Start New Project**
3. Choose **GitHub** (or create account if first time)
4. Authorize Railway to access your GitHub repos

### Step 2: Deploy Backend

1. In Railway dashboard, click **New Project**
2. Select **Deploy from GitHub repo**
3. Search for & select your `skatching` repo
4. Click **Deploy Now**
5. Wait for Railway to build (this takes ~2-3 minutes)

### Step 3: Configure Environment Variables

1. In Railway dashboard, go to your project
2. Click **Variables** tab
3. Add the following variables (click **Add Variable** for each):

| Key | Value |
|-----|-------|
| `ADMIN_USER` | `wakoumer4@gmail.com` |
| `ADMIN_PASS_HASH` | `$2a$10$oTZF.SemRF5.IEelpUB8Ouv5X2iGT/eFFL8yQGcEEm1aUWZtbuvIC` |
| `JWT_SECRET` | Generate: Run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `PORT` | `5000` |
| `MONGO_URI` | (Leave empty for now, or add MongoDB Atlas URL) |

4. Click **Deploy** (or it auto-deploys on variable change)
5. Wait for deployment to complete

### Step 4: Get Your Backend URL

1. In Railway, go to **Deployments** tab
2. Click the latest deployment
3. Look for **Public URL** (e.g., `https://skatching-backend-prod.railway.app`)
4. **Copy this URL** — you'll need it for the frontend

**After this step**: Backend is live! ✅

---

## Phase 3: Frontend Deployment (Vercel)

### Step 1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Click **Sign Up**
3. Choose **GitHub** (easiest)
4. Authorize Vercel to access your GitHub repos

### Step 2: Deploy Frontend

1. In Vercel dashboard, click **Add New** → **Project**
2. Search for & select your `skatching` repo
3. Click **Import**

### Step 3: Configure Project

1. **Root Directory**: Select `client`
2. **Framework**: Keep as `Vite`
3. **Build Command**: `npm run build` (should auto-fill)
4. **Output Directory**: `dist` (should auto-fill)
5. Click **Deploy**
6. Wait for build to complete (~2-3 minutes)

### Step 4: Add Environment Variables

1. After deploy, go to **Settings** tab
2. Click **Environment Variables**
3. Add:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://your-railway-url` (from Phase 2 Step 4)
4. Click **Add**
5. Click **Redeploy** to rebuild with the new env var

**After this step**: Frontend is live! ✅

---

## Phase 4: Verify Everything Works

### Test Frontend
1. Go to your Vercel URL (e.g., `https://skatching.vercel.app`)
2. Browse scholarships — should show sample data ✅
3. Click a scholarship → should load details ✅

### Test Admin Login
1. Go to `/admin/login` (e.g., `https://skatching.vercel.app/admin/login`)
2. Enter credentials:
   - Email: `wakoumer4@gmail.com`
   - Password: `Umerw@123456`
3. Should redirect to dashboard showing applications ✅

### Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot connect to API" | Check `VITE_API_URL` env var in Vercel. Ensure Railway URL is correct. |
| "Invalid credentials" | Verify `ADMIN_USER` and `ADMIN_PASS_HASH` in Railway. Restart deployment. |
| Blank page | Check browser console (F12) for errors. Check Vercel logs. |
| 502 Bad Gateway | Backend is down. Check Railway logs. |

---

## Phase 5: Optional MongoDB Setup

To persist data across server restarts:

1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Sign up / Log in
3. Create a free cluster
4. Create a database user (strong password!)
5. Whitelist your IP (or use `0.0.0.0/0` for anywhere)
6. Copy connection string (e.g., `mongodb+srv://user:pass@cluster.mongodb.net/skatching`)
7. In Railway dashboard, add variable:
   - **Key**: `MONGO_URI`
   - **Value**: Your connection string
8. Redeploy backend

---

## 🎉 Deployment Complete!

Your app is now live!

- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-app.railway.app`
- **Admin**: `https://your-app.vercel.app/admin/login`

### Next Steps

- Share your app link with friends/family
- Monitor logs in Railway & Vercel dashboards
- Set up custom domain (optional, in Vercel settings)
- Enable auto-redeploy on GitHub push (should be default)

### Custom Domain (Optional)

1. In Vercel, go to **Settings** → **Domains**
2. Add your domain (e.g., `scholarships.com`)
3. Follow DNS setup instructions

---

## ⚠️ Production Security Checklist

- [ ] `JWT_SECRET` is a random 32-character string (not hardcoded)
- [ ] `.env` file is in `.gitignore` (never commit secrets!)
- [ ] Backend is on HTTPS only
- [ ] MongoDB password is strong (if using)
- [ ] Admin email/password is changed from default
- [ ] CORS is restricted to your frontend domain (optional security hardening)

---

## 📞 Support

If deployment fails:
1. Check Railway logs (Deployments tab)
2. Check Vercel logs (Deployments tab)
3. Review environment variables are set correctly
4. Ensure GitHub repo has all required files
5. Try redeploying manually from dashboard

---

**Last Updated**: 2026-06-21  
**Status**: Ready for Production 🚀
