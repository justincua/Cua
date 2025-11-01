#!/bin/bash

# Cua Maze - Quick Launch Script

echo "🦀 Cua Maze - Crypto Meme Pacman 2026 💎"
echo "========================================"
echo ""

# Check if Python 3 is available
if command -v python3 &> /dev/null; then
    echo "✅ Python 3 found"
    echo "🚀 Starting local server on http://localhost:8000"
    echo ""
    echo "📝 Controls:"
    echo "   Desktop: Arrow Keys or WASD"
    echo "   Mobile: Swipe or use D-pad"
    echo ""
    echo "🎮 Open your browser to: http://localhost:8000"
    echo ""
    echo "Press Ctrl+C to stop the server"
    echo ""
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "✅ Python found"
    echo "🚀 Starting local server on http://localhost:8000"
    echo ""
    echo "📝 Controls:"
    echo "   Desktop: Arrow Keys or WASD"
    echo "   Mobile: Swipe or use D-pad"
    echo ""
    echo "🎮 Open your browser to: http://localhost:8000"
    echo ""
    echo "Press Ctrl+C to stop the server"
    echo ""
    python -m SimpleHTTPServer 8000
else
    echo "❌ Python not found"
    echo ""
    echo "📝 Alternative options:"
    echo "   1. Open index.html directly in your browser"
    echo "   2. Install Python: https://www.python.org/downloads/"
    echo "   3. Use Node.js: npx http-server -p 8000"
    echo ""
fi
