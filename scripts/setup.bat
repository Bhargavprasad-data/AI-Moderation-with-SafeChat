@echo off
REM AI Harassment Detection System Setup Script for Windows
REM This script sets up the development environment

echo 🚀 Setting up AI Harassment Detection System...

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    pause
    exit /b 1
)

REM Create environment files if they don't exist
echo 📝 Creating environment files...

if not exist backend\.env (
    copy backend\env.config backend\.env
    echo ✅ Created backend\.env
)

if not exist ai-service\.env (
    copy ai-service\env.config ai-service\.env
    echo ✅ Created ai-service\.env
)

if not exist frontend\.env (
    copy frontend\env.config frontend\.env
    echo ✅ Created frontend\.env
)

REM Install dependencies
echo 📦 Installing dependencies...

REM Install root dependencies
call npm install

REM Install backend dependencies
cd backend
call npm install
cd ..

REM Install frontend dependencies
cd frontend
call npm install
cd ..

REM Install AI service dependencies
cd ai-service
pip install -r requirements.txt
cd ..

echo ✅ Dependencies installed successfully!

REM Start services with Docker Compose
echo 🐳 Starting services with Docker Compose...
docker-compose up -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 30 /nobreak >nul

REM Check service health
echo 🔍 Checking service health...

REM Check MongoDB
docker-compose exec mongodb mongosh --eval "db.runCommand('ping')" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ MongoDB is running
) else (
    echo ❌ MongoDB is not responding
)

REM Check Backend
curl -f http://localhost:5000/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend is running
) else (
    echo ❌ Backend is not responding
)

REM Check AI Service
curl -f http://localhost:5001/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ AI Service is running
) else (
    echo ❌ AI Service is not responding
)

REM Check Frontend
curl -f http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend is running
) else (
    echo ❌ Frontend is not responding
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo 📱 Access the application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:5000
echo    AI Service: http://localhost:5001
echo.
echo 👤 Default admin credentials:
echo    Username: admin
echo    Password: admin123
echo.
echo 📚 For more information, see README.md
echo.
echo 🛠️  Useful commands:
echo    docker-compose logs -f          # View all logs
echo    docker-compose down             # Stop all services
echo    docker-compose restart          # Restart all services
echo    docker-compose ps               # Check service status

pause
