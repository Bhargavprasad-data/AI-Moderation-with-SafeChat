#!/bin/bash

# Development script for running all services locally
# This script starts all services in development mode

echo "🚀 Starting AI Harassment Detection System in Development Mode..."

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Starting MongoDB..."
    
    # Try to start MongoDB with Docker
    if command -v docker &> /dev/null; then
        docker run -d -p 27017:27017 --name mongodb-dev mongo:7.0
        echo "✅ MongoDB started with Docker"
    else
        echo "❌ Please start MongoDB manually or install Docker"
        exit 1
    fi
fi

# Create environment files if they don't exist
if [ ! -f backend/.env ]; then
    cp backend/env.config backend/.env
fi

if [ ! -f ai-service/.env ]; then
    cp ai-service/env.config ai-service/.env
fi

if [ ! -f frontend/.env ]; then
    cp frontend/env.config frontend/.env
fi

# Function to start a service
start_service() {
    local service_name=$1
    local service_dir=$2
    local start_command=$3
    
    echo "🔄 Starting $service_name..."
    cd "$service_dir"
    
    # Start service in background
    $start_command &
    local pid=$!
    
    # Store PID for cleanup
    echo $pid > "../$service_name.pid"
    
    cd ..
    echo "✅ $service_name started (PID: $pid)"
}

# Start AI Service
start_service "ai-service" "ai-service" "python app.py"

# Wait for AI service to be ready
echo "⏳ Waiting for AI service to initialize..."
sleep 10

# Start Backend
start_service "backend" "backend" "npm run dev"

# Wait for backend to be ready
echo "⏳ Waiting for backend to initialize..."
sleep 5

# Start Frontend
start_service "frontend" "frontend" "npm start"

echo ""
echo "🎉 All services started successfully!"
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
echo "🛠️  To stop all services, run: ./scripts/stop.sh"
echo "📊 To view logs, run: ./scripts/logs.sh"

# Keep script running
echo "Press Ctrl+C to stop all services..."
trap 'echo "🛑 Stopping all services..."; ./scripts/stop.sh; exit' INT

# Wait for user interrupt
while true; do
    sleep 1
done
