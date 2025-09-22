@echo off
REM Start all services for AI Harassment Detection System

echo 🚀 Starting AI Harassment Detection System...
echo.

REM Check if MongoDB is running
netstat -an | findstr :27017 >nul
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB is not running. Starting MongoDB...
    echo Please install MongoDB or Docker to run MongoDB.
    echo For now, the system will use file-based storage.
    echo.
)

REM Start AI Service
echo 🤖 Starting AI Service...
start "AI Service" cmd /k "cd ai-service && python app_simple.py"
timeout /t 3 /nobreak >nul

REM Start Backend
echo 🔧 Starting Backend...
start "Backend" cmd /k "cd backend && npm start"
timeout /t 5 /nobreak >nul

REM Start Frontend
echo 🎨 Starting Frontend...
start "Frontend" cmd /k "cd frontend && npm start"
timeout /t 3 /nobreak >nul

echo.
echo ✅ All services started!
echo.
echo 🌐 Access your application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:5000
echo    AI Service: http://localhost:5001
echo.
echo 👤 Default login:
echo    Username: admin
echo    Password: admin123
echo.
echo Press any key to exit...
pause >nul
