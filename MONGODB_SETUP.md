# MongoDB Setup Guide

## 🚨 MongoDB Connection Issue Fixed!

The authentication error has been resolved by updating the MongoDB connection string to work without authentication.

## 🚀 Quick MongoDB Setup Options

### Option 1: Docker (Recommended - Easiest)

**Install Docker Desktop:**
1. Download Docker Desktop from: https://www.docker.com/products/docker-desktop/
2. Install and start Docker Desktop
3. Run this command:
```bash
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

### Option 2: Local MongoDB Installation

**Download and Install MongoDB:**
1. Go to: https://www.mongodb.com/try/download/community
2. Download MongoDB Community Server for Windows
3. Install with default settings
4. Start MongoDB service:
```bash
# Windows Command Prompt (as Administrator)
net start MongoDB

# Or PowerShell (as Administrator)
Start-Service MongoDB
```

### Option 3: MongoDB Atlas (Cloud - No Local Installation)

**Use MongoDB Atlas (Free):**
1. Go to: https://www.mongodb.com/atlas
2. Create a free account
3. Create a free cluster
4. Get your connection string
5. Update `backend/.env` with your Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/harassment_detection
```

## 🔧 Current Configuration

The backend is now configured to connect to MongoDB without authentication:

```env
MONGODB_URI=mongodb://localhost:27017/harassment_detection
```

## ✅ Test MongoDB Connection

After setting up MongoDB, test the connection:

```bash
# Test if MongoDB is running
netstat -an | findstr :27017

# Or test with MongoDB client
mongo --eval "db.runCommand('ping')"
```

## 🚀 Start the System

Once MongoDB is running:

**Step 1: Start MongoDB** (Choose one option above)

**Step 2: Start AI Service**
```bash
cd ai-service
python app_simple.py
```

**Step 3: Start Backend**
```bash
cd backend
npm start
```

**Step 4: Start Frontend**
```bash
cd frontend
npm start
```

## 🔍 Troubleshooting

### MongoDB Not Starting
```bash
# Check if port 27017 is in use
netstat -an | findstr :27017

# Kill process using port 27017 (if needed)
netstat -ano | findstr :27017
taskkill /PID <PID_NUMBER> /F
```

### Authentication Errors
- ✅ **Fixed**: Updated connection string to remove authentication
- The backend now connects to MongoDB without credentials

### Connection Refused
- Ensure MongoDB is running on port 27017
- Check firewall settings
- Verify MongoDB service is started

## 📊 MongoDB Status Check

Run this to verify MongoDB is working:

```bash
# Check if MongoDB is listening on port 27017
netstat -an | findstr :27017

# Expected output:
# TCP    0.0.0.0:27017          0.0.0.0:0              LISTENING
```

## 🎯 Next Steps

1. **Choose a MongoDB setup option** (Docker recommended)
2. **Start MongoDB** using your chosen method
3. **Start the backend** - it should now connect successfully
4. **Access the application** at http://localhost:3000

---

**The MongoDB authentication issue has been resolved!** 🎉
