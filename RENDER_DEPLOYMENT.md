# Deploying to Render.com - Step-by-Step Guide

This guide will walk you through deploying your Macro Market Tone Dashboard to Render.com.

## 📋 Prerequisites

Before you begin, make sure you have:
- ✅ A GitHub account
- ✅ Your code pushed to a GitHub repository
- ✅ A Render.com account (free tier works!)
- ✅ Your FRED API key ready

---

## 🚀 Step-by-Step Deployment

### Step 1: Push Your Code to GitHub

If you haven't already, you need to push your code to GitHub:

1. **Initialize Git repository (if not already done):**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Market Trifecta Dashboard"
   ```

2. **Create a new repository on GitHub:**
   - Go to https://github.com/new
   - Name it (e.g., `market-trifecta-dashboard`)
   - Don't initialize with README (you already have files)
   - Click "Create repository"

3. **Push your code to GitHub:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/market-trifecta-dashboard.git
   git branch -M main
   git push -u origin main
   ```

   Replace `YOUR_USERNAME` with your GitHub username.

---

### Step 2: Sign Up / Log In to Render

1. Go to https://render.com
2. Click **"Get Started for Free"** or **"Sign In"**
3. Sign up using your GitHub account (recommended - easiest way)

---

### Step 3: Create a New Web Service

1. Once logged in, click the **"New +"** button in the top right
2. Select **"Web Service"**
3. If prompted, connect your GitHub account (if not already connected)
4. Find and select your repository: `market-trifecta-dashboard` (or whatever you named it)
5. Click **"Connect"**

---

### Step 4: Configure the Service

Render will auto-detect your `render.yaml` file, but let's verify the settings:

#### Basic Settings:
- **Name:** `market-tone-dashboard` (or any name you like)
- **Region:** Choose closest to you (e.g., `Oregon (US West)`)
- **Branch:** `main` (or `master` if that's your default branch)
- **Root Directory:** Leave empty (defaults to root)

#### Build & Deploy Settings:

**Build Command:**
```bash
pip install -r requirements.txt && npm install && npm run build
```

**Start Command:**
```bash
python api_server_production.py
```

#### Environment Variables:

Click **"Add Environment Variable"** and add:

- **Key:** `FRED_API_KEY`
- **Value:** Your actual FRED API key (the one from your `.env` file)

**IMPORTANT:** Keep this secure! Never commit your API key to GitHub.

#### Advanced Settings (Optional):

- **Plan:** Free (or choose paid if you need more resources)
- **Health Check Path:** `/api/` (this is already set in render.yaml)

---

### Step 5: Deploy!

1. Click **"Create Web Service"** at the bottom
2. Render will start building your application
3. Watch the build logs - this may take 5-10 minutes on first deploy

**What happens during build:**
- Installs Python dependencies
- Installs Node.js dependencies
- Builds the React frontend
- Starts your application

---

### Step 6: Access Your Application

Once deployment is complete:

1. Render will provide a URL like: `https://market-tone-dashboard.onrender.com`
2. Click the URL or copy it to your browser
3. Your app should be live! 🎉

---

## ⚙️ Using render.yaml (Automatic Configuration)

If you use the `render.yaml` file (already created in your project), Render will auto-configure everything:

1. Just select **"Infrastructure as Code"** when creating the service
2. Select your `render.yaml` file
3. Only thing you need to do manually: Set `FRED_API_KEY` in environment variables

---

## 🔧 Updating Your Deployment

After making code changes:

1. **Commit and push to GitHub:**
   ```bash
   git add .
   git commit -m "Your update message"
   git push origin main
   ```

2. **Render will automatically:**
   - Detect the push
   - Start a new build
   - Deploy the updated version
   - Keep the old version running until the new one is ready

You can see deployment progress in the Render dashboard.

---

## 📝 Important Notes

### Port Configuration
Render automatically sets the `PORT` environment variable. The production server (`api_server_production.py`) is already configured to use it, so no changes needed!

### Environment Variables
- **FRED_API_KEY** - Required (set this in Render dashboard)
- **PORT** - Automatically set by Render (don't need to set this)

### File Structure
Render expects:
- `requirements.txt` - Python dependencies ✅
- `package.json` - Node.js dependencies ✅
- `api_server_production.py` - Start script ✅
- `render.yaml` - Configuration (optional but helpful) ✅

### CORS Settings
The production server already allows all origins in development. For production on Render, it will accept requests from your Render domain automatically.

---

## 🐛 Troubleshooting

### Build Fails

**Problem:** Build command fails
- **Solution:** Check the build logs in Render dashboard. Common issues:
  - Missing dependencies in `requirements.txt` or `package.json`
  - Build timeout (free tier has limits)
  - Node.js version mismatch

### Application Won't Start

**Problem:** Service starts but crashes
- **Solution:** 
  - Check logs in Render dashboard
  - Make sure `FRED_API_KEY` is set
  - Verify `api_server_production.py` is the start command

### API Works But Frontend Doesn't Load

**Problem:** Can access `/api/` but not the main page
- **Solution:** 
  - Check that `npm run build` completed successfully
  - Verify `dist/` folder exists in build logs
  - Check that static files are being served correctly

### SSL Certificate Errors

**Problem:** SSL errors when fetching data
- **Solution:** Already handled in `utils/config.py` - should work automatically

### Timeout on Free Tier

**Problem:** Service goes to sleep after 15 minutes of inactivity (free tier)
- **Solution:** 
  - First request after sleep takes ~30 seconds to wake up
  - Consider upgrading to paid tier if you need always-on service
  - Or set up a cron job to ping your service periodically

---

## 💰 Render Free Tier Limits

- **Services sleep after 15 minutes of inactivity**
- **750 hours/month free** (enough for 24/7 single service)
- **100GB bandwidth/month**
- **Auto-sleep and wake-up** (may cause cold starts)

If you need:
- Always-on service
- Faster cold starts
- More resources

Consider upgrading to the **Starter Plan ($7/month)**.

---

## 🔄 Manual Deployment (Without render.yaml)

If you prefer to configure manually in the Render dashboard:

1. **Create Web Service** from GitHub repo
2. **Settings:**
   - Build Command: `pip install -r requirements.txt && npm install && npm run build`
   - Start Command: `python api_server_production.py`
   - Environment: `Python 3`
3. **Environment Variables:**
   - Add `FRED_API_KEY` with your key
4. **Deploy!**

---

## 📞 Need Help?

- **Render Docs:** https://render.com/docs
- **Render Community:** https://community.render.com
- **Check Logs:** Click on your service → "Logs" tab for detailed error messages

---

## ✅ Deployment Checklist

Before deploying, make sure:

- [ ] Code is pushed to GitHub
- [ ] `render.yaml` is in the repository (optional but recommended)
- [ ] `requirements.txt` is up to date
- [ ] `package.json` is correct
- [ ] `api_server_production.py` exists
- [ ] `.env` file is NOT committed to Git (it's in `.gitignore`)
- [ ] You have your FRED_API_KEY ready to paste into Render

After deploying:

- [ ] Build completes successfully
- [ ] Service shows "Live" status
- [ ] Can access the application URL
- [ ] Can access `/api/` endpoint
- [ ] Frontend loads correctly
- [ ] Can calculate market tone scores

---

**Congratulations!** Your application is now live on the internet! 🚀
