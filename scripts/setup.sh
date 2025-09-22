#!/bin/bash

# AI Harassment Detection System Setup Script
# This script sets up the development environment

echo "🚀 Setting up AI Harassment Detection System..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create environment files if they don't exist
echo "📝 Creating environment files..."

if [ ! -f backend/.env ]; then
    cp backend/env.config backend/.env
    echo "✅ Created backend/.env"
fi

if [ ! -f ai-service/.env ]; then
    cp ai-service/env.config ai-service/.env
    echo "✅ Created ai-service/.env"
fi

if [ ! -f frontend/.env ]; then
    cp frontend/env.config frontend/.env
    echo "✅ Created frontend/.env"
fi

# Install dependencies
echo "📦 Installing dependencies..."

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install AI service dependencies
cd ai-service
pip install -r requirements.txt
cd ..

echo "✅ Dependencies installed successfully!"

# Start services with Docker Compose
echo "🐳 Starting services with Docker Compose..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Check service health
echo "🔍 Checking service health..."

# Check MongoDB
if docker-compose exec mongodb mongosh --eval "db.runCommand('ping')" &> /dev/null; then
    echo "✅ MongoDB is running"
else
    echo "❌ MongoDB is not responding"
fi

# Check Backend
if curl -f http://localhost:5000/api/health &> /dev/null; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is not responding"
fi

# Check AI Service
if curl -f http://localhost:5001/health &> /dev/null; then
    echo "✅ AI Service is running"
else
    echo "❌ AI Service is not responding"
fi

# Check Frontend
if curl -f http://localhost:3000 &> /dev/null; then
    echo "✅ Frontend is running"
else
    echo "❌ Frontend is not responding"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📱 Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   AI Service: http://localhost:5001"
echo ""
echo "👤 Default admin credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📚 For more information, see README.md"
echo ""
echo "🛠️  Useful commands:"
echo "   docker-compose logs -f          # View all logs"
echo "   docker-compose down             # Stop all services"
echo "   docker-compose restart          # Restart all services"
echo "   docker-compose ps               # Check service status"
