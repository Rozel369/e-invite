@echo off
title E-Invite Localhost
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm was not found. Please install Node.js first.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
)

echo Starting E-Invite dev server at http://localhost:3000 ...
echo Press Ctrl+C to stop the server.
echo.

start "" /b cmd /c "ping -n 4 127.0.0.1 >nul && start http://localhost:3000"
call npm run dev

pause
