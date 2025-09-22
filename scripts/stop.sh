#!/bin/bash

# Stop script for development services
# This script stops all running services

echo "🛑 Stopping AI Harassment Detection System..."

# Function to stop a service
stop_service() {
    local service_name=$1
    local pid_file="$service_name.pid"
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 "$pid" 2>/dev/null; then
            echo "🔄 Stopping $service_name (PID: $pid)..."
            kill "$pid"
            rm "$pid_file"
            echo "✅ $service_name stopped"
        else
            echo "⚠️  $service_name was not running"
            rm "$pid_file"
        fi
    else
        echo "⚠️  No PID file found for $service_name"
    fi
}

# Stop all services
stop_service "frontend"
stop_service "backend"
stop_service "ai-service"

# Stop MongoDB if running in Docker
if docker ps | grep -q mongodb-dev; then
    echo "🔄 Stopping MongoDB..."
    docker stop mongodb-dev
    docker rm mongodb-dev
    echo "✅ MongoDB stopped"
fi

echo ""
echo "🎉 All services stopped successfully!"
