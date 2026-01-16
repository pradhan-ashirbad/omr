# Quick Start Guide

Get up and running with the OMR Sheet Generator in 5 minutes!

## 🚀 Quick Setup

### For Linux/macOS Users:

1. **Start the Backend Server:**
```bash
./start_backend.sh
```

2. **In a new terminal, start the Frontend:**
```bash
./start_frontend.sh
```

3. **Open your browser to:**
```
http://localhost:8000
```

### For Windows Users:

1. **Start the Backend Server:**
   - Double-click `start_backend.bat` or run in CMD:
   ```
   start_backend.bat
   ```

2. **Start the Frontend:**
   - Double-click `start_frontend.bat` or run in CMD:
   ```
   start_frontend.bat
   ```

3. **Open your browser to:**
   ```
   http://localhost:8000
   ```

## 📝 Using the Application

### Generate an OMR Sheet:

1. Fill in your **institution name**
2. Set **number of questions** (e.g., 50)
3. Choose **options per question** (4 or 5)
4. Edit **instructions** if needed
5. Click **"Preview OMR Sheet"**
6. Click **"Download as PDF"** to save

### Grade an OMR Sheet:

1. Switch to **"Grade OMR Sheet"** tab
2. **Upload** a photo of the filled OMR sheet
3. Click **"Process & Grade"**
4. **Enter the answer key** (e.g., ABCDABCD...)
5. Click **"Grade Now"**
6. View your **results and analysis**!

## 🎯 Tips for Best Results

- Use good lighting when photographing sheets
- Keep the sheet flat and aligned
- Fill bubbles completely with black/blue pen
- Avoid shadows and blurriness

## ⚡ Troubleshooting

**Backend won't start?**
- Make sure Python 3.8+ is installed: `python --version` or `python3 --version`
- Install dependencies manually: `cd backend && pip install -r requirements.txt`

**Can't connect to backend?**
- Check if backend is running on http://localhost:5000
- Try visiting http://localhost:5000/health

**Frontend not loading?**
- Try opening `frontend/index.html` directly in your browser
- Make sure JavaScript is enabled

## 📚 Need More Help?

Check out the full [README.md](README.md) for detailed documentation!

---

**Happy Grading! 🎓**
