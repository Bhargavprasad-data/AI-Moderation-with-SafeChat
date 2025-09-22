# 🚀 AI Harassment Detection System - Startup Guide

## ✅ System Status: READY TO RUN!

All dependencies have been successfully installed and tested:
- ✅ **Backend**: Running on http://localhost:5000
- ✅ **AI Service**: Running on http://localhost:5001  
- ✅ **Frontend**: Ready to start on http://localhost:3000

## 🎯 How to Start the Complete System

### Method 1: Manual Startup (Recommended for Development)

**Step 1: Start MongoDB**
```bash
# Option A: Using Docker (Recommended)
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# Option B: Install MongoDB locally and start the service
# Download from: https://www.mongodb.com/try/download/community
```

**Step 2: Start AI Service**
```bash
# Open Terminal 1
cd ai-service
python app_simple.py
```
✅ **Expected Output**: 
```
INFO:__main__:Starting AI service on port 5001
INFO:__main__:Using rule-based classification (no ML model required)
* Running on http://127.0.0.1:5001
```

**Step 3: Start Backend**
```bash
# Open Terminal 2
cd backend
npm start
```
✅ **Expected Output**:
```
MongoDB connected successfully
Server running on port 5000
```

**Step 4: Start Frontend**
```bash
# Open Terminal 3
cd frontend
npm start
```
✅ **Expected Output**:
```
webpack compiled successfully
Local: http://localhost:3000
```

### Method 2: Docker Compose (All-in-One)

```bash
# Start all services at once
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## 🌐 Access Your Application

Once all services are running:

| Service | URL | Status |
|---------|-----|--------|
| **Frontend** | http://localhost:3000 | ✅ Ready |
| **Backend API** | http://localhost:5000 | ✅ Running |
| **AI Service** | http://localhost:5001 | ✅ Running |

## 👤 Default Login Credentials

- **Username**: `admin`
- **Password**: `admin123`

## 🧪 Test the System

### 1. Open the Frontend
Navigate to http://localhost:3000

### 2. Login
Use the credentials: `admin` / `admin123`

### 3. Test Message Classification

**Safe Messages** (should show as SAFE):
- "Hello, how are you today?"
- "This is a great project!"
- "Thank you for your help."

**Toxic Messages** (should be flagged):
- "You are stupid and worthless!"
- "I hate this stupid system!"
- "This is garbage!"

### 4. Admin Dashboard
- Navigate to http://localhost:3000/admin
- View flagged messages
- Review and moderate content

## 🔧 Troubleshooting

### Backend Issues
```bash
# If backend fails to start
cd backend
npm install
npm start

# Check if MongoDB is running
docker ps | grep mongo
```

### AI Service Issues
```bash
# If AI service fails
cd ai-service
python app_simple.py

# Test AI service directly
curl http://localhost:5001/health
```

### Frontend Issues
```bash
# If frontend fails to start
cd frontend
npm install
npm start

# Clear cache if needed
npm start -- --reset-cache
```

### MongoDB Issues
```bash
# Check MongoDB status
docker ps | grep mongo

# Start MongoDB if not running
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# Remove and restart MongoDB
docker rm mongodb
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

## 📊 System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React.js      │    │   Node.js       │    │   Python        │
│   Frontend      │◄──►│   Express.js    │◄──►│   Flask         │
│   (Port 3000)   │    │   Backend       │    │   AI Service    │
│                 │    │   (Port 5000)   │    │   (Port 5001)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         └─────────────►│   MongoDB       │◄─────────────┘
                        │   Database      │
                        │   (Port 27017)  │
                        └─────────────────┘
```

## 🎉 Success Indicators

✅ **AI Service**: Shows "Starting AI service on port 5001"  
✅ **Backend**: Shows "MongoDB connected successfully"  
✅ **Frontend**: Opens in browser without errors  
✅ **Chat**: Messages appear in real-time  
✅ **AI Detection**: Toxic messages get flagged with appropriate labels  
✅ **Admin Dashboard**: Shows flagged messages and statistics  

## 🚀 Next Steps

1. **Test the System**: Send various messages to test AI classification
2. **Explore Features**: Try the admin dashboard and user management
3. **Customize**: Modify the AI classification rules in `ai-service/app_simple.py`
4. **Deploy**: Use Docker Compose for production deployment

## 📚 Additional Resources

- **README.md**: Comprehensive documentation
- **PROJECT_STRUCTURE.md**: Detailed architecture overview
- **ENVIRONMENT_SETUP.md**: Environment configuration guide
- **QUICK_START.md**: Quick reference guide

---

**🎉 Your AI Harassment Detection System is now fully operational!**

**Start with**: http://localhost:3000
