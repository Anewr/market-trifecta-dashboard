# Deployment Guide - Macro Market Tone Dashboard

This guide covers multiple ways to package and deploy your application outside the coding environment.

## 🎯 Deployment Options

Choose the option that best fits your needs:

1. **Production Build (Recommended)** - Build React app and serve from Python backend
2. **Standalone Executable** - Package everything as a Windows executable
3. **Cloud Deployment** - Deploy to cloud platforms (Render, Railway, Heroku)
4. **Docker Container** - Package as a container for easy deployment
5. **Production Server Setup** - Run on a VPS or dedicated server

---

## Option 1: Production Build (Recommended for Most Cases)

This builds the React app into static files and serves them from the FastAPI backend. Everything runs in one process.

### Steps:

1. **Build the React frontend:**
   ```bash
   npm run build
   ```
   This creates a `dist/` folder with optimized production files.

2. **Update the API server to serve static files** (see `api_server_production.py`)

3. **Run the production server:**
   ```bash
   python api_server_production.py
   ```
   The app will be available at `http://localhost:8000`

### Advantages:
- ✅ Single process (easier to manage)
- ✅ Optimized production builds
- ✅ Works on any machine with Python
- ✅ No need for Node.js in production

### Files created:
- `api_server_production.py` - Production-ready server
- `dist/` - Built React application

---

## Option 2: Standalone Executable (Windows)

Package everything as a single `.exe` file using PyInstaller.

### Prerequisites:
```bash
pip install pyinstaller
```

### Steps:

1. **Build the React frontend:**
   ```bash
   npm run build
   ```

2. **Package the Python backend:**
   ```bash
   pyinstaller --onefile --name "MarketToneDashboard" --add-data "dist;dist" --add-data "ingestion;ingestion" --add-data "scoring;scoring" --add-data "utils;utils" --add-data "data;data" --hidden-import=uvicorn.lifespan.on --hidden-import=uvicorn.lifespan.off api_server_production.py
   ```

3. **Create the executable:**
   - The `.exe` will be in the `dist/` folder
   - Double-click to run (requires Python installed on target machine)

### Advantages:
- ✅ Single executable file
- ✅ Easy distribution
- ⚠️ Still requires Python runtime
- ⚠️ Large file size (~50-100MB)

---

## Option 3: Cloud Deployment

Deploy to cloud platforms for internet access.

### Platform Options:

#### A. Render (Recommended - Free tier available)

1. **Create `render.yaml`:**
   ```yaml
   services:
     - type: web
       name: market-tone-dashboard
       env: python
       buildCommand: pip install -r requirements.txt && npm install && npm run build
       startCommand: python api_server_production.py
       envVars:
         - key: FRED_API_KEY
           sync: false
   ```

2. **Deploy:** Connect your GitHub repo to Render

#### B. Railway

1. Create `Procfile`:
   ```
   web: python api_server_production.py
   ```

2. Set environment variables in Railway dashboard

#### C. Heroku

1. Create `Procfile`:
   ```
   web: python api_server_production.py
   ```

2. Add buildpacks:
   ```bash
   heroku buildpacks:add heroku/nodejs
   heroku buildpacks:add heroku/python
   ```

---

## Option 4: Docker Container

Package everything in a Docker container for consistent deployment.

### Steps:

1. **Build the Docker image:**
   ```bash
   docker build -t market-tone-dashboard .
   ```

2. **Run the container:**
   ```bash
   docker run -p 8000:8000 -e FRED_API_KEY=your_key market-tone-dashboard
   ```

### Advantages:
- ✅ Works everywhere Docker runs
- ✅ Consistent environment
- ✅ Easy to scale

---

## Option 5: Production Server Setup

Run on a VPS or dedicated server.

### Steps:

1. **Set up the server:**
   - Install Python 3.9+, Node.js, nginx
   - Clone your repository

2. **Build the React app:**
   ```bash
   npm install
   npm run build
   ```

3. **Set up as a systemd service** (see `market-tone.service`)

4. **Configure nginx** as reverse proxy (see `nginx.conf.example`)

5. **Run as background service:**
   ```bash
   sudo systemctl start market-tone
   sudo systemctl enable market-tone
   ```

---

## 📋 Pre-Deployment Checklist

- [ ] Build React frontend: `npm run build`
- [ ] Test production build locally
- [ ] Set `FRED_API_KEY` environment variable
- [ ] Test all features in production mode
- [ ] Update CORS settings if deploying to a domain
- [ ] Review security settings
- [ ] Set up error logging
- [ ] Create backup of data directory

---

## 🔧 Configuration Files Needed

The following files will be created in the deployment process:
- `api_server_production.py` - Production API server
- `Dockerfile` - Docker container definition
- `render.yaml` - Render deployment config
- `Procfile` - Heroku/Railway deployment config
- `nginx.conf.example` - Nginx configuration example
- `market-tone.service` - Systemd service file

---

## 🚀 Quick Start - Production Build (Recommended)

If you just want to get it running in production mode quickly:

```bash
# 1. Build React app
npm run build

# 2. Run production server
python api_server_production.py

# 3. Open browser to http://localhost:8000
```

That's it! The app is now running in production mode.

---

## 📞 Need Help?

See individual deployment option files for detailed instructions:
- `DEPLOY_PRODUCTION.md` - Production build details
- `DEPLOY_DOCKER.md` - Docker deployment
- `DEPLOY_CLOUD.md` - Cloud platform deployment
