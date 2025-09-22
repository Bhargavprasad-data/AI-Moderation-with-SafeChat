@echo off
REM Create .env files from config files
echo Creating .env files...

REM Backend .env
if not exist backend\.env (
    copy backend\env.config backend\.env
    echo ✅ Created backend\.env
) else (
    echo ⚠️  backend\.env already exists
)

REM AI Service .env
if not exist ai-service\.env (
    copy ai-service\env.config ai-service\.env
    echo ✅ Created ai-service\.env
) else (
    echo ⚠️  ai-service\.env already exists
)

REM Frontend .env
if not exist frontend\.env (
    copy frontend\env.config frontend\.env
    echo ✅ Created frontend\.env
) else (
    echo ⚠️  frontend\.env already exists
)

echo.
echo 🎉 Environment files created successfully!
echo.
echo 📝 You can now edit these files if needed:
echo    backend\.env
echo    ai-service\.env
echo    frontend\.env
echo.
pause
