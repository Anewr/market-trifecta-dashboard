@echo off
echo ========================================================================
echo Starting Macro Market Tone Dashboard
echo ========================================================================
echo.
echo This script will start the Python API server.
echo You will need to open a SECOND terminal window to start the React app.
echo.
echo Press any key to continue or Ctrl+C to cancel...
pause > nul

echo.
echo [1/3] Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo [2/3] Starting Python API server on port 8000...
echo.
echo ========================================================================
echo IMPORTANT: Keep this window open!
echo ========================================================================
echo.
echo In a NEW terminal window, run:
echo   cd "C:\Users\anewr\Documents\Intra Capital\programs\market_trifecta_react"
echo   npm run dev
echo.
echo Then open http://localhost:3000 in your browser.
echo.
echo ========================================================================
echo.

python api_server.py

pause
