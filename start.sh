#!/bin/bash

# OMR Application Startup Script
# Optimized version with error handling

set -e

echo "========================================"
echo "  OMR Sheet System - Starting Server   "
echo "========================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

# Check Python version
PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
echo "Python version: $PYTHON_VERSION"

# Navigate to backend directory
cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install/upgrade dependencies
echo "Installing dependencies..."
pip install --upgrade pip -q
pip install -r requirements.txt -q

# Create uploads folder
mkdir -p uploads

echo ""
echo "========================================"
echo "  Starting Flask Backend Server        "
echo "========================================"
echo ""
echo "Server: http://localhost:5000"
echo "Health Check: http://localhost:5000/health"
echo ""
echo "Press CTRL+C to stop the server"
echo ""

# Start the server
python app.py
