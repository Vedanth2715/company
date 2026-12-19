@echo off
REM Company Portal - Startup Script for Windows

echo.
echo ============================================================
echo   COMPANY PORTAL - STARTUP WIZARD
echo ============================================================
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found. Please install Python 3.8+
    pause
    exit /b 1
)
echo [OK] Python found

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found. Please install from https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js found

REM Install backend dependencies
echo.
echo Installing backend dependencies...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Backend dependencies installed

REM Install frontend dependencies
echo.
echo Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Frontend dependencies installed

echo.
echo ============================================================
echo   [OK] Setup Complete!
echo ============================================================
echo.
echo Next Steps:
echo.
echo 1. Start Backend (Terminal 1):
echo    cd backend
echo    python app.py
echo.
echo 2. Start Frontend (Terminal 2):
echo    cd frontend
echo    npm start
echo.
echo 3. Open browser: http://localhost:3000
echo.
echo Test Credentials:
echo   Admin:    admin@test.com / password123
echo   Employee: employee@test.com / password123
echo.
pause
