@echo off
REM Start MongoDB without authentication for development

echo Starting MongoDB for development...

REM Check if MongoDB is already running
netstat -an | findstr :27017 >nul
if %errorlevel% equ 0 (
    echo MongoDB is already running on port 27017
    echo You can now start the backend service
    pause
    exit /b 0
)

REM Try to start MongoDB service (if installed locally)
echo Attempting to start MongoDB service...
net start MongoDB >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ MongoDB service started successfully
    echo You can now start the backend service
    pause
    exit /b 0
)

REM If service start failed, try to run mongod directly
echo MongoDB service not found. Trying to run mongod directly...
echo.
echo Please ensure MongoDB is installed on your system.
echo Download from: https://www.mongodb.com/try/download/community
echo.
echo If MongoDB is installed, you can start it manually by running:
echo mongod --dbpath C:\data\db
echo.
echo Or install Docker Desktop and run:
echo docker run -d -p 27017:27017 --name mongodb mongo:7.0
echo.

pause
