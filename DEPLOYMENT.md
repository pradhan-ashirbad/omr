# Deployment Guide for OMR Application

## Overview

This OMR (Optical Mark Recognition) application consists of:
- **Frontend**: Static HTML/CSS/JS files in `frontend/`
- **Backend**: Python Flask API with OpenCV in `backend/`

## Deployment Options

### Option 1: Full Stack on Vercel (Recommended with Limitations)

**Pros:**
- Single deployment platform
- Automatic HTTPS and CDN
- Free tier available

**Cons:**
- OpenCV dependency is large (~50MB) - may hit Vercel limits
- Serverless functions have cold start delays
- 30-second timeout for image processing

**Steps:**

1. **Connect your repository to Vercel**
   ```bash
   # Install Vercel CLI (optional)
   npm i -g vercel

   # Deploy
   vercel
   ```

2. **Configure Vercel Project Settings**
   - Root Directory: `.` (leave empty or set to root)
   - Build Command: (leave empty)
   - Output Directory: (leave empty)
   - Install Command: `pip install -r api/requirements.txt`

3. **Important Notes**
   - The `vercel.json` configuration is already set up
   - Frontend will be served as static files
   - Backend runs as serverless function at `/api/*`
   - Health check at `/health`

4. **If deployment fails with size error:**
   - OpenCV is too large for Vercel's 50MB limit
   - Use Option 2 or Option 3 below

### Option 2: Split Deployment (Frontend on Vercel, Backend Elsewhere)

**Best for:**
- Applications with large dependencies (OpenCV)
- Long-running image processing tasks
- Production applications

**Recommended Backend Platforms:**
- **Railway.app** (easiest Python deployment)
- **Render.com** (free tier available)
- **Fly.io** (great for Docker)
- **Heroku** (classic choice)

**Steps:**

1. **Deploy Backend to Railway (Example)**
   ```bash
   # Install Railway CLI
   npm i -g @railway/cli

   # Login and init
   railway login
   railway init

   # Deploy backend
   cd backend
   railway up
   ```

2. **Deploy Frontend to Vercel**

   Create `vercel-static.json`:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "frontend/**",
         "use": "@vercel/static"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "/frontend/$1"
       }
     ]
   }
   ```

3. **Update Frontend API URL**

   In `frontend/script.js`, update the API base URL:
   ```javascript
   const API_BASE_URL = 'https://your-railway-app.railway.app';
   ```

### Option 3: Docker Deployment (Production Ready)

**Best for:**
- Full control over environment
- Scaling requirements
- Professional deployments

**Create `Dockerfile` in root:**

```dockerfile
FROM python:3.11-slim

# Install system dependencies for OpenCV
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    libgthread-2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy and install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY backend/ ./backend/
COPY frontend/ ./frontend/

WORKDIR /app/backend

# Expose port
EXPOSE 5000

# Run with gunicorn
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:app"]
```

**Deploy to:**
- **Fly.io**: `fly launch` and `fly deploy`
- **Railway**: Detects Dockerfile automatically
- **Render**: Connect repo, set Docker environment

## Current Vercel Configuration

The repository includes these files for Vercel deployment:

1. **`vercel.json`**: Routes frontend static files and backend API
2. **`api/index.py`**: Serverless function entry point
3. **`api/requirements.txt`**: Dependencies (with opencv-python-headless)
4. **`.vercelignore`**: Excludes unnecessary files

## Troubleshooting

### 404 Error on Vercel

**Cause**: Vercel isn't finding the files or routes aren't configured

**Solutions**:
1. Check Vercel deployment logs
2. Verify `vercel.json` is in the root directory
3. Ensure frontend files are in `frontend/` directory
4. Check if deployment succeeded without errors

### "Function too large" Error

**Cause**: OpenCV + dependencies exceed 50MB limit

**Solutions**:
1. Use `opencv-python-headless` (already in `api/requirements.txt`)
2. If still too large, use Option 2 (split deployment)
3. Consider using Railway or Render for backend

### Image Processing Timeout

**Cause**: Vercel serverless functions timeout after 10s (free) or 60s (pro)

**Solutions**:
1. Upgrade to Vercel Pro for longer timeouts
2. Optimize image processing (already optimized in code)
3. Use dedicated server (Option 2 or 3)

### CORS Errors

**Cause**: Frontend and backend on different domains

**Solutions**:
1. Already handled by Flask-CORS in backend
2. Ensure CORS is configured for your frontend domain
3. In `backend/app.py`, update CORS if needed:
   ```python
   CORS(app, origins=['https://your-frontend.vercel.app'])
   ```

## Testing Your Deployment

1. **Health Check**
   ```bash
   curl https://your-app.vercel.app/health
   ```
   Should return:
   ```json
   {
     "status": "healthy",
     "timestamp": "...",
     "service": "omr-backend"
   }
   ```

2. **Frontend**
   - Visit `https://your-app.vercel.app/`
   - Should see the OMR application interface

3. **API Test**
   ```bash
   curl -X POST https://your-app.vercel.app/api/detect \
     -F "image=@test-sheet.jpg" \
     -F "numQuestions=50"
   ```

## Recommended Deployment Strategy

Based on your needs:

- **Quick Demo**: Try Vercel with current config (may hit size limits)
- **Small Scale**: Frontend on Vercel, Backend on Railway
- **Production**: Docker on Fly.io or Render with auto-scaling

## Next Steps

1. Try deploying to Vercel with current configuration
2. If size limit errors occur, switch to split deployment
3. Monitor performance and scale as needed

## Support

For deployment issues:
- Check Vercel deployment logs
- Review error messages in console
- Ensure all dependencies are compatible
