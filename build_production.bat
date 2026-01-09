@echo off
echo ========================================================================
echo Building Macro Market Tone Dashboard for Production
echo ========================================================================
echo.

echo [1/4] Building React frontend...
call npm run build
if errorlevel 1 (
    echo ERROR: React build failed!
    pause
    exit /b 1
)

echo.
echo [2/4] Checking if dist folder exists...
if not exist "dist" (
    echo ERROR: dist folder not found after build!
    pause
    exit /b 1
)

echo.
echo [3/4] Checking Python dependencies...
call venv\Scripts\activate.bat
python -c "import fastapi, uvicorn" 2>nul
if errorlevel 1 (
    echo WARNING: FastAPI or uvicorn not found. Installing...
    pip install -r requirements.txt
)

echo.
echo [4/4] Build complete!
echo.
echo ========================================================================
echo Production build ready!
echo ========================================================================
echo.
echo To start the production server:
echo   1. Activate virtual environment: venv\Scripts\Activate.ps1
echo   2. Run: python api_server_production.py
echo   3. Open: http://localhost:8000
echo.
echo ========================================================================
pause
