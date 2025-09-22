# 🚀 Quick Start Guide

## ✅ Dependencies Installed!

All dependencies have been successfully installed:
- ✅ Backend (Node.js) - All packages installed
- ✅ AI Service (Python) - All packages installed  
- ✅ Frontend (React) - All packages installed

## 🎯 How to Run the System

### Option 1: Start All Services Manually (Recommended for Development)

**Step 1: Start MongoDB**
```bash
# Using Docker (Recommended)
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# Or install MongoDB locally and start the service
```

**Step 2: Start AI Service**
```bash
# Open Terminal 1
cd ai-service
python app.py
```
Wait for: `Starting AI service on port 5001`

**Step 3: Start Backend**
```bash
# Open Terminal 2  
cd backend
npm start
```
Wait for: `Server running on port 5000`

**Step 4: Start Frontend**
```bash
# Open Terminal 3
cd frontend
npm start
```
Wait for: `webpack compiled successfully`

### Option 2: Docker Compose (All-in-One)

```bash
# Start all services at once
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

## 🌐 Access Points

Once all services are running:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **AI Service**: http://localhost:5001

## 👤 Default Login

- **Username**: `admin`
- **Password**: `admin123`

## 🔧 Troubleshooting

### Backend Issues
```bash
# If you get "Cannot find module" errors
cd backend
npm install
npm start
```

### AI Service Issues
```bash
# If Python packages are missing
cd ai-service
pip install flask flask-cors transformers torch python-dotenv requests
python app.py
```

### Frontend Issues
```bash
# If React fails to start
cd frontend
npm install
npm start
```

### MongoDB Issues
```bash
# Check if MongoDB is running
docker ps | grep mongo

# Start MongoDB if not running
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

## 🧪 Test the System

1. **Open Frontend**: http://localhost:3000
2. **Login**: Use admin/admin123
3. **Send Messages**: Try both safe and toxic messages
4. **Check AI Detection**: Toxic messages should be flagged
5. **Admin Dashboard**: Access at http://localhost:3000/admin

## 📱 Example Messages to Test

**Safe Messages:**
- "Hello, how are you today?"
- "This is a great project!"
- "Thank you for your help."

**Toxic Messages (for testing):**
- "You are stupid and worthless!"
- "I hate this stupid system!"
- "This is garbage!"

## 🎉 Success Indicators

✅ **AI Service**: Shows "Model loaded successfully!"  
✅ **Backend**: Shows "MongoDB connected successfully"  
✅ **Frontend**: Opens in browser without errors  
✅ **Chat**: Messages appear in real-time  
✅ **AI Detection**: Toxic messages get flagged  

---

**Your AI Harassment Detection System is ready to use!** 🎉
