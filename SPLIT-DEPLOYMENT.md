# Split Deployment Guide: Frontend on Vercel + Backend on Railway

This guide walks you through deploying the OMR application with a split architecture:
- **Frontend**: Vercel (static files)
- **Backend**: Railway (Python Flask with OpenCV)

## Why Split Deployment?

Vercel's serverless functions have a 50MB size limit, and OpenCV exceeds this. By deploying the backend separately on Railway (which has no size limits), we get:
- ✅ No size limitations
- ✅ Better performance for image processing
- ✅ Free tier available on both platforms
- ✅ Easy to scale independently

---

## Part 1: Deploy Backend to Railway (5 minutes)

### Step 1: Sign Up for Railway

1. Go to [railway.app](https://railway.app)
2. Click "Login" and sign in with GitHub
3. Authorize Railway to access your repositories

### Step 2: Create New Project

1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Choose your repository: `pradhan-ashirbad/omr`
4. Select branch: `claude/branch-chain-deployment-effects-avqGd`

### Step 3: Configure the Backend

Railway will auto-detect Python. Configure these settings:

**Root Directory**: Leave empty (or set to `/`)

**Build Command**:
```bash
pip install -r backend/requirements.txt
```

**Start Command**:
```bash
cd backend && gunicorn -w 4 -b 0.0.0.0:$PORT app:app --timeout 120
```

### Step 4: Add Environment Variables (Optional)

In Railway project settings, add:
- `FLASK_ENV` = `production`
- `MAX_CONTENT_LENGTH` = `16777216`

### Step 5: Deploy and Get URL

1. Click "Deploy"
2. Wait 2-3 minutes for build to complete
3. Once deployed, click "Settings" → "Generate Domain"
4. Copy your Railway URL (e.g., `https://omr-production.up.railway.app`)

**✅ Backend is now live!** Test it:
```bash
curl https://your-railway-url.railway.app/health
```

---

## Part 2: Deploy Frontend to Vercel (3 minutes)

### Step 1: Configure API URL

Before deploying to Vercel, you need to tell the frontend where the backend is.

**Option A: Update index.html** (Recommended)

Add this script tag in `/home/user/omr/frontend/index.html` right after the opening `<head>` tag:

```html
<script>
  // Replace this URL with your Railway backend URL
  window.API_BASE_URL = 'https://your-railway-url.railway.app';
</script>
```

**Option B: Environment Variable** (Advanced)

Create `frontend/.env`:
```
VITE_API_BASE_URL=https://your-railway-url.railway.app
```

### Step 2: Commit the Changes

```bash
# Make sure you updated the API URL in index.html first!
git add frontend/index.html
git commit -m "Configure frontend to use Railway backend"
git push origin claude/branch-chain-deployment-effects-avqGd
```

### Step 3: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository: `pradhan-ashirbad/omr`
4. Configure project:
   - **Framework Preset**: Other
   - **Root Directory**: Leave empty
   - **Build Command**: Leave empty
   - **Output Directory**: Leave empty
   - **Branch**: `claude/branch-chain-deployment-effects-avqGd`

5. Click "Deploy"

### Step 4: Test Your Deployment

Once deployed, you'll get a URL like `https://your-project.vercel.app`

1. Visit the URL
2. Try generating an OMR sheet
3. Try uploading and grading a sheet

**✅ Frontend is now live!**

---

## Part 3: Enable CORS for Railway Backend

The backend needs to accept requests from your Vercel frontend.

### Update CORS Settings

The backend (`backend/app.py`) already has Flask-CORS installed. You may need to update it:

```python
# In backend/app.py, update the CORS configuration:
CORS(app, origins=[
    'http://localhost:5000',
    'https://your-project.vercel.app',  # Add your Vercel URL
    'https://*.vercel.app'  # Allow all Vercel preview deployments
])
```

---

## Configuration Summary

### Files Created/Modified:

1. **`vercel.json`** - Static-only configuration for frontend
2. **`railway.json`** - Railway deployment configuration
3. **`Procfile`** - Alternative Railway start command
4. **`frontend/script.js`** - Updated to support external API URL
5. **`frontend/index.html`** - (You need to add API URL script)

### Your URLs:

- **Frontend (Vercel)**: `https://your-project.vercel.app`
- **Backend (Railway)**: `https://your-railway-url.railway.app`
- **Health Check**: `https://your-railway-url.railway.app/health`
- **API Endpoint**: `https://your-railway-url.railway.app/api/detect`

---

## Troubleshooting

### Frontend shows "Failed to fetch" or CORS error

**Problem**: Backend CORS not configured for your Vercel domain

**Solution**:
1. Update `backend/app.py` CORS settings with your Vercel URL
2. Commit and push changes
3. Railway will automatically redeploy

### Backend deployment fails on Railway

**Problem**: Build or start command incorrect

**Solution**:
- Check Railway logs in the dashboard
- Ensure `backend/requirements.txt` exists
- Verify the start command uses `$PORT` variable

### Frontend deployed but shows old content

**Problem**: Browser cache or Vercel cache

**Solution**:
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Clear Vercel cache: Redeploy with "Clear Cache and Redeploy"

---

## Alternative: Deploy Backend to Render

If you prefer Render over Railway:

1. Go to [render.com](https://render.com)
2. Create "New Web Service"
3. Connect GitHub repository
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn -w 4 -b 0.0.0.0:$PORT app:app`
   - **Environment**: Python 3

---

## Cost Breakdown

**Railway Free Tier**:
- $5 free credit per month
- Enough for ~500 hours of server time
- Perfect for personal projects and demos

**Vercel Free Tier**:
- Unlimited bandwidth for personal projects
- 100 GB-hours of serverless function execution (not needed in split deployment)
- Perfect for static sites

**Total Cost**: $0 for most use cases! 🎉

---

## Next Steps

After successful deployment:

1. ✅ Test the full workflow (generate sheet → download PDF → upload image → grade)
2. ✅ Set up custom domain (optional)
3. ✅ Monitor logs and performance
4. ✅ Consider adding authentication for production use

---

## Support

For issues:
- Check Railway logs: Railway Dashboard → Deployments → View Logs
- Check Vercel logs: Vercel Dashboard → Project → Deployments → View Function Logs
- Test backend directly: `curl https://your-backend.railway.app/health`
