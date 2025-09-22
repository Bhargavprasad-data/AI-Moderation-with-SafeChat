#!/bin/bash
# Create .env files from config files

echo "Creating .env files..."

# Backend .env
if [ ! -f backend/.env ]; then
    cp backend/env.config backend/.env
    echo "✅ Created backend/.env"
else
    echo "⚠️  backend/.env already exists"
fi

# AI Service .env
if [ ! -f ai-service/.env ]; then
    cp ai-service/env.config ai-service/.env
    echo "✅ Created ai-service/.env"
else
    echo "⚠️  ai-service/.env already exists"
fi

# Frontend .env
if [ ! -f frontend/.env ]; then
    cp frontend/env.config frontend/.env
    echo "✅ Created frontend/.env"
else
    echo "⚠️  frontend/.env already exists"
fi

echo ""
echo "🎉 Environment files created successfully!"
echo ""
echo "📝 You can now edit these files if needed:"
echo "   backend/.env"
echo "   ai-service/.env"
echo "   frontend/.env"
echo ""
