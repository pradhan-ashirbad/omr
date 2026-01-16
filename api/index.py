"""
Vercel serverless function entry point for OMR backend
"""
import sys
import os
from pathlib import Path

# Add the backend directory to the Python path
backend_path = Path(__file__).parent.parent / 'backend'
sys.path.insert(0, str(backend_path))

# Change working directory to backend to ensure relative paths work
os.chdir(str(backend_path))

# Import the Flask app from backend
from app import app

# Vercel expects an 'app' variable for Python WSGI applications
# The Flask app is already named 'app', so no additional wrapper needed
