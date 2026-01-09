#!/bin/bash

echo "========================================================================"
echo "Building Macro Market Tone Dashboard for Production"
echo "========================================================================"
echo

echo "[1/4] Building React frontend..."
npm run build
if [ $? -ne 0 ]; then
    echo "ERROR: React build failed!"
    exit 1
fi

echo
echo "[2/4] Checking if dist folder exists..."
if [ ! -d "dist" ]; then
    echo "ERROR: dist folder not found after build!"
    exit 1
fi

echo
echo "[3/4] Checking Python dependencies..."
source venv/bin/activate 2>/dev/null || python3 -m venv venv && source venv/bin/activate
python -c "import fastapi, uvicorn" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "WARNING: FastAPI or uvicorn not found. Installing..."
    pip install -r requirements.txt
fi

echo
echo "[4/4] Build complete!"
echo
echo "========================================================================"
echo "Production build ready!"
echo "========================================================================"
echo
echo "To start the production server:"
echo "  1. Activate virtual environment: source venv/bin/activate"
echo "  2. Run: python api_server_production.py"
echo "  3. Open: http://localhost:8000"
echo
echo "========================================================================"
