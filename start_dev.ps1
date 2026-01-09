# PowerShell script to start both servers for Windows

Write-Host "Starting Macro Market Tone Dashboard..." -ForegroundColor Green

# Start Python API server in background
Write-Host "Starting Python API server on port 8000..." -ForegroundColor Yellow
Start-Process python -ArgumentList "api_server.py" -WindowStyle Minimized

# Wait a moment for API to start
Start-Sleep -Seconds 2

# Start React dev server
Write-Host "Starting React dev server on port 3000..." -ForegroundColor Yellow
npm run dev
