# Quick Deployment Guide - Get Started in 5 Minutes

This is the **simplest way** to package your application for production use.

## 🚀 Quick Production Build (Recommended)

This builds everything and runs in a single process - perfect for most use cases.

### Step 1: Build the React Frontend

**Windows:**
```bash
npm run build
```

**Or use the batch script:**
```bash
build_production.bat
```

**Linux/Mac:**
```bash
npm run build
```

**Or use the shell script:**
```bash
chmod +x build_production.sh
./build_production.sh
```

### Step 2: Start the Production Server

```bash
# Activate virtual environment (if not already activated)
.\venv\Scripts\Activate.ps1    # Windows PowerShell
# or
source venv/bin/activate       # Linux/Mac

# Run production server
python api_server_production.py
```

### Step 3: Open Your Browser

Navigate to: **http://localhost:8000**

That's it! Your application is now running in production mode.

---

## 📦 What Gets Built?

When you run `npm run build`, it creates a `dist/` folder containing:
- Optimized HTML, CSS, and JavaScript
- Minified and bundled assets
- Production-ready React application

The production server (`api_server_production.py`) serves these static files along with the API.

---

## 🌐 Making It Available on Your Network

If you want to access it from other devices on your network:

1. Find your local IP address:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Linux/Mac: `ifconfig` or `ip addr`

2. Start the server with:
   ```bash
   python api_server_production.py
   ```
   (It already binds to `0.0.0.0` which allows network access)

3. Access from other devices at: `http://YOUR_IP_ADDRESS:8000`

**Example:** If your IP is `192.168.1.100`, access it at `http://192.168.1.100:8000`

---

## 💾 Creating a Standalone Package

To package everything for distribution to another computer:

1. **Build the React app:**
   ```bash
   npm run build
   ```

2. **Create a deployment package:**
   - Copy the entire project folder
   - Or create a ZIP file with these contents:
     ```
     market_trifecta_react/
     ├── dist/                    # Built React app (from npm run build)
     ├── ingestion/              # Python modules
     ├── scoring/                # Python modules
     ├── utils/                  # Python modules
     ├── data/                   # Data directory
     ├── api_server_production.py  # Production server
     ├── requirements.txt        # Python dependencies
     └── .env                    # Your environment variables (FRED_API_KEY)
     ```

3. **On the target computer:**
   - Install Python 3.9+
   - Install dependencies: `pip install -r requirements.txt`
   - Set up `.env` file with `FRED_API_KEY`
   - Run: `python api_server_production.py`

---

## 🐳 Docker Deployment (Alternative)

If you have Docker installed:

### Build and run with Docker Compose:

```bash
# Build and start
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

Access at: **http://localhost:8000**

### Build and run with Docker directly:

```bash
# Build image
docker build -t market-tone-dashboard .

# Run container
docker run -p 8000:8000 -e FRED_API_KEY=your_key_here market-tone-dashboard
```

**Advantages of Docker:**
- Works on any system with Docker
- Consistent environment
- Easy to deploy to cloud platforms

---

## ☁️ Cloud Deployment Options

### Option 1: Render (Free tier available)

1. Push code to GitHub
2. Go to https://render.com
3. Connect your repository
4. Use the `render.yaml` file (already created)
5. Set `FRED_API_KEY` in environment variables
6. Deploy!

### Option 2: Railway

1. Push code to GitHub
2. Go to https://railway.app
3. Create new project from GitHub
4. Set environment variables (FRED_API_KEY)
5. Deploy!

### Option 3: Heroku

1. Install Heroku CLI
2. Create app: `heroku create your-app-name`
3. Set environment: `heroku config:set FRED_API_KEY=your_key`
4. Deploy: `git push heroku main`

---

## ⚙️ Production Configuration Tips

### Update CORS for Production Domain

Edit `api_server_production.py` and update `ALLOWED_ORIGINS`:

```python
ALLOWED_ORIGINS = [
    "http://localhost:8000",
    "https://yourdomain.com",  # Add your production domain
]
```

### Set Production Port

Edit `api_server_production.py` to change the port:

```python
uvicorn.run(
    app,
    host="0.0.0.0",
    port=8000,  # Change this to your desired port
)
```

### Environment Variables

Make sure `.env` file contains:
```
FRED_API_KEY=your_actual_fred_api_key_here
```

---

## 🔧 Troubleshooting

**Problem:** "React app not built"
- **Solution:** Run `npm run build` first

**Problem:** Port already in use
- **Solution:** Change port in `api_server_production.py` or stop the conflicting service

**Problem:** API works but UI doesn't load
- **Solution:** Check that `dist/` folder exists and contains `index.html`

**Problem:** CORS errors
- **Solution:** Update `ALLOWED_ORIGINS` in `api_server_production.py` with your domain

---

## 📋 Next Steps

For more advanced deployment options, see:
- `DEPLOYMENT_GUIDE.md` - Comprehensive deployment guide
- `Dockerfile` - Docker containerization
- `docker-compose.yml` - Docker Compose setup
- `render.yaml` - Render.com deployment config

---

**Need help?** Check the main `DEPLOYMENT_GUIDE.md` for detailed instructions on each deployment method.
