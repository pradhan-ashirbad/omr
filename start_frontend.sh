#!/bin/bash

echo "🌐 Starting OMR Frontend..."
echo "================================"

# Navigate to frontend directory
cd frontend

# Check if Python is available for simple HTTP server
if command -v python3 &> /dev/null; then
    echo "✅ Starting frontend on http://localhost:8000"
    echo "================================"
    echo "Press CTRL+C to stop the server"
    echo ""
    python3 -m http.server 8000
else
    echo "❌ Python 3 is not installed."
    echo "Please open frontend/index.html directly in your browser."
    echo ""

    # Try to open in default browser
    if command -v xdg-open &> /dev/null; then
        xdg-open index.html
    elif command -v open &> /dev/null; then
        open index.html
    else
        echo "Please manually open: $(pwd)/index.html"
    fi
fi
