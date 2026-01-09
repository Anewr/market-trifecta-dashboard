#!/bin/bash

# Start script for development environment
# Starts both the Python API server and React dev server

echo "Starting Macro Market Tone Dashboard..."

# Start Python API server in background
echo "Starting Python API server on port 8000..."
python api_server.py &
API_PID=$!

# Wait a moment for API to start
sleep 2

# Start React dev server
echo "Starting React dev server on port 3000..."
npm run dev

# Cleanup: kill API server when React server stops
trap "kill $API_PID 2>/dev/null" EXIT
