@echo off
echo ========================================================================
echo Starting Macro Market Tone Dashboard - PRODUCTION MODE
echo ========================================================================
echo.

REM Check if dist folder exists
if not exist "dist" (
    echo ERROR: React app not built!
    echo.
    echo Please build the React app first:
    echo   1. Run: npm run build
    echo   2. Or run: build_production.bat
    echo.
    pause
    exit /b 1
)

echo [1/2] Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo [2/2] Starting production server on port 8000...
echo.
echo ========================================================================
echo Production server starting...
echo ========================================================================
echo.
echo The application will be available at:
echo   - Frontend: http://localhost:8000
echo   - API: http://localhost:8000/api
echo   - API Docs: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server.
echo.
echo ========================================================================
echo.

python api_server_production.py

pause
