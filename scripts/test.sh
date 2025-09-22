#!/bin/bash

# Test script for the AI Harassment Detection System
# This script runs tests for all services

echo "🧪 Running AI Harassment Detection System Tests"
echo "=============================================="

# Function to run tests for a service
run_tests() {
    local service_name=$1
    local service_dir=$2
    local test_command=$3
    
    echo ""
    echo "🔄 Running tests for $service_name..."
    echo "----------------------------------------"
    
    cd "$service_dir"
    
    if $test_command; then
        echo "✅ $service_name tests passed"
    else
        echo "❌ $service_name tests failed"
        cd ..
        return 1
    fi
    
    cd ..
}

# Check if services are running
echo "🔍 Checking if services are running..."

# Check AI Service
if curl -f http://localhost:5001/health &> /dev/null; then
    echo "✅ AI Service is running"
else
    echo "❌ AI Service is not running. Please start it first."
    exit 1
fi

# Check Backend
if curl -f http://localhost:5000/api/health &> /dev/null; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is not running. Please start it first."
    exit 1
fi

# Run AI Service tests
echo ""
echo "🤖 Testing AI Service..."
echo "======================="

# Test AI service endpoints
echo "Testing /health endpoint..."
if curl -f http://localhost:5001/health &> /dev/null; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed"
fi

echo "Testing /classify endpoint..."
response=$(curl -s -X POST http://localhost:5001/classify \
  -H "Content-Type: application/json" \
  -d '{"text": "This is a test message"}')

if echo "$response" | grep -q "label"; then
    echo "✅ Classification test passed"
    echo "Response: $response"
else
    echo "❌ Classification test failed"
    echo "Response: $response"
fi

echo "Testing /model_info endpoint..."
if curl -f http://localhost:5001/model_info &> /dev/null; then
    echo "✅ Model info test passed"
else
    echo "❌ Model info test failed"
fi

# Run Backend tests
echo ""
echo "🔧 Testing Backend..."
echo "===================="

# Test backend endpoints
echo "Testing /api/health endpoint..."
if curl -f http://localhost:5000/api/health &> /dev/null; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed"
fi

echo "Testing authentication endpoints..."
# Test signup
signup_response=$(curl -s -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "email": "test@example.com", "password": "testpass123"}')

if echo "$signup_response" | grep -q "success"; then
    echo "✅ Signup test passed"
else
    echo "❌ Signup test failed"
    echo "Response: $signup_response"
fi

# Test login
login_response=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "password": "testpass123"}')

if echo "$login_response" | grep -q "token"; then
    echo "✅ Login test passed"
    # Extract token for further tests
    token=$(echo "$login_response" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
else
    echo "❌ Login test failed"
    echo "Response: $login_response"
fi

# Test message endpoint with token
if [ ! -z "$token" ]; then
    echo "Testing message endpoint..."
    message_response=$(curl -s -X POST http://localhost:5000/api/messages \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token" \
      -d '{"content": "Hello, this is a test message!"}')
    
    if echo "$message_response" | grep -q "success"; then
        echo "✅ Message test passed"
    else
        echo "❌ Message test failed"
        echo "Response: $message_response"
    fi
fi

# Run Frontend tests (if available)
echo ""
echo "🎨 Testing Frontend..."
echo "====================="

if [ -d "frontend" ]; then
    cd frontend
    
    if [ -f "package.json" ] && grep -q "test" package.json; then
        echo "Running frontend tests..."
        if npm test -- --watchAll=false --passWithNoTests; then
            echo "✅ Frontend tests passed"
        else
            echo "❌ Frontend tests failed"
        fi
    else
        echo "⚠️  No test script found in frontend"
    fi
    
    cd ..
else
    echo "⚠️  Frontend directory not found"
fi

# Integration tests
echo ""
echo "🔗 Running Integration Tests..."
echo "==============================="

# Test complete flow: send message -> AI classification -> storage
echo "Testing complete message flow..."

# Login and get token
login_response=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}')

if echo "$login_response" | grep -q "token"; then
    token=$(echo "$login_response" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    
    # Send a potentially toxic message
    toxic_message="You are stupid and worthless!"
    message_response=$(curl -s -X POST http://localhost:5000/api/messages \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token" \
      -d "{\"content\": \"$toxic_message\"}")
    
    if echo "$message_response" | grep -q "flagged"; then
        echo "✅ Toxic message detection test passed"
    else
        echo "❌ Toxic message detection test failed"
        echo "Response: $message_response"
    fi
    
    # Send a safe message
    safe_message="Hello, how are you today?"
    safe_response=$(curl -s -X POST http://localhost:5000/api/messages \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $token" \
      -d "{\"content\": \"$safe_message\"}")
    
    if echo "$safe_response" | grep -q "SAFE"; then
        echo "✅ Safe message detection test passed"
    else
        echo "❌ Safe message detection test failed"
        echo "Response: $safe_response"
    fi
else
    echo "❌ Could not login for integration tests"
fi

echo ""
echo "🎉 Test suite completed!"
echo ""
echo "📊 Summary:"
echo "   - AI Service: Tested classification endpoints"
echo "   - Backend: Tested API endpoints and authentication"
echo "   - Frontend: Tested React components"
echo "   - Integration: Tested complete message flow"
echo ""
echo "💡 For more detailed testing, run individual test suites:"
echo "   cd backend && npm test"
echo "   cd frontend && npm test"
echo "   cd ai-service && python -m pytest"
