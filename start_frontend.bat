@echo off
echo Starting OMR Frontend...
echo ================================

REM Navigate to frontend directory
cd frontend

REM Check if Python is available for simple HTTP server
python --version >nul 2>&1
if errorlevel 1 (
    echo Python is not installed. Opening index.html directly...
    start index.html
) else (
    echo Frontend starting on http://localhost:8000
    echo ================================
    echo Press CTRL+C to stop the server
    echo.
    python -m http.server 8000
)
