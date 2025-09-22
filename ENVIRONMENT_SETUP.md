# Environment Configuration Guide

## 📝 Environment Files Created

The following `.env` files have been automatically created for you:

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://admin:password123@localhost:27017/harassment_detection?authSource=admin
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
AI_SERVICE_URL=http://localhost:5001
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### AI Service (.env)
```env
PORT=5001
FLASK_ENV=development
MODEL_NAME=unitary/toxic-bert
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## 🔧 Configuration Details

### Backend Configuration

| Variable | Description | Default Value |
|----------|-------------|---------------|
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://admin:password123@localhost:27017/harassment_detection?authSource=admin` |
| `JWT_SECRET` | Secret key for JWT tokens | `your_super_secret_jwt_key_change_this_in_production_12345` |
| `AI_SERVICE_URL` | URL of the AI service | `http://localhost:5001` |
| `NODE_ENV` | Environment mode | `development` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:3000` |

### AI Service Configuration

| Variable | Description | Default Value |
|----------|-------------|---------------|
| `PORT` | AI service port | `5001` |
| `FLASK_ENV` | Flask environment | `development` |
| `MODEL_NAME` | Hugging Face model name | `unitary/toxic-bert` |

### Frontend Configuration

| Variable | Description | Default Value |
|----------|-------------|---------------|
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:5000/api` |
| `REACT_APP_SOCKET_URL` | WebSocket server URL | `http://localhost:5000` |

## 🚀 Quick Start

The environment files are already configured for local development. You can start the system immediately:

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Option 2: Manual Setup
```bash
# Windows
scripts\setup.bat

# Linux/Mac
./scripts/setup.sh
```

## 🔒 Security Considerations

### Production Environment

For production deployment, you **MUST** change the following:

1. **JWT Secret**: Change `JWT_SECRET` to a strong, random string
2. **MongoDB Credentials**: Use strong passwords and proper authentication
3. **Database URL**: Use MongoDB Atlas or a secure database instance
4. **Environment**: Set `NODE_ENV=production` and `FLASK_ENV=production`

### Example Production Configuration

#### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/harassment_detection?retryWrites=true&w=majority
JWT_SECRET=your_very_strong_random_secret_key_here_123456789
AI_SERVICE_URL=http://ai-service:5001
NODE_ENV=production
CLIENT_URL=https://yourdomain.com
```

#### AI Service (.env)
```env
PORT=5001
FLASK_ENV=production
MODEL_NAME=unitary/toxic-bert
```

#### Frontend (.env)
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
REACT_APP_SOCKET_URL=https://api.yourdomain.com
```

## 🐳 Docker Environment

When using Docker Compose, environment variables are automatically configured:

```yaml
# docker-compose.yml
services:
  backend:
    environment:
      PORT: 5000
      MONGODB_URI: mongodb://admin:password123@mongodb:27017/harassment_detection?authSource=admin
      JWT_SECRET: your_super_secret_jwt_key_change_this_in_production
      AI_SERVICE_URL: http://ai-service:5001
      NODE_ENV: production
      CLIENT_URL: http://localhost:3000
```

## 🔧 Customization

### Changing Ports

If you need to change ports, update all related configurations:

1. **Backend**: Change `PORT` in `backend/.env`
2. **AI Service**: Change `PORT` in `ai-service/.env`
3. **Frontend**: Update `REACT_APP_API_URL` and `REACT_APP_SOCKET_URL` in `frontend/.env`
4. **Docker**: Update port mappings in `docker-compose.yml`

### Using Different AI Models

To use a different toxicity detection model:

1. Update `MODEL_NAME` in `ai-service/.env`
2. Modify the model loading code in `ai-service/app.py`
3. Update the classification logic if needed

### Database Configuration

#### Local MongoDB
```env
MONGODB_URI=mongodb://localhost:27017/harassment_detection
```

#### MongoDB with Authentication
```env
MONGODB_URI=mongodb://username:password@localhost:27017/harassment_detection?authSource=admin
```

#### MongoDB Atlas (Cloud)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/harassment_detection?retryWrites=true&w=majority
```

## 🛠️ Troubleshooting

### Common Issues

1. **Environment Variables Not Loading**
   - Ensure `.env` files are in the correct directories
   - Check file permissions
   - Restart the services after changes

2. **Database Connection Issues**
   - Verify MongoDB is running
   - Check connection string format
   - Ensure database credentials are correct

3. **AI Service Not Responding**
   - Check if Python dependencies are installed
   - Verify the model can be loaded
   - Check AI service logs

4. **Frontend API Connection Issues**
   - Verify `REACT_APP_API_URL` is correct
   - Check CORS configuration in backend
   - Ensure backend is running

### Environment Validation

You can validate your environment setup by running:

```bash
# Check if all services are running
scripts/test.sh

# View service logs
scripts/logs.sh

# Check Docker services
docker-compose ps
```

## 📚 Additional Resources

- [Node.js Environment Variables](https://nodejs.org/en/learn/command-line/how-to-read-environment-variables-from-nodejs)
- [React Environment Variables](https://create-react-app.dev/docs/adding-custom-environment-variables/)
- [Flask Environment Variables](https://flask.palletsprojects.com/en/2.3.x/config/)
- [MongoDB Connection Strings](https://docs.mongodb.com/manual/reference/connection-string/)

---

**Your environment is now properly configured and ready to run!** 🎉
