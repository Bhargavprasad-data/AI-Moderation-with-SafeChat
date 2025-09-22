#!/bin/bash

# Logs script for development services
# This script shows logs for all running services

echo "📊 AI Harassment Detection System Logs"
echo "======================================"

# Function to show logs for a service
show_logs() {
    local service_name=$1
    local pid_file="$service_name.pid"
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if kill -0 "$pid" 2>/dev/null; then
            echo ""
            echo "📋 $service_name logs (PID: $pid):"
            echo "----------------------------------------"
            # Note: In a real implementation, you would tail the log files
            # For now, we'll just show that the service is running
            echo "Service is running..."
        else
            echo "⚠️  $service_name is not running"
        fi
    else
        echo "⚠️  No PID file found for $service_name"
    fi
}

# Show logs for all services
show_logs "ai-service"
show_logs "backend"
show_logs "frontend"

# Show Docker logs if using Docker
if docker ps | grep -q mongodb-dev; then
    echo ""
    echo "📋 MongoDB logs:"
    echo "----------------------------------------"
    docker logs mongodb-dev --tail 20
fi

echo ""
echo "💡 Tip: Use 'docker-compose logs -f' for Docker-based deployment"
echo "💡 Tip: Use 'tail -f <log-file>' to follow specific log files"
