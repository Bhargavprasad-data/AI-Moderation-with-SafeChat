# AI Harassment Detection System - Project Structure

## 📁 Directory Structure

```
ai-harassment-detection-system/
├── 📁 backend/                          # Node.js/Express Backend
│   ├── 📁 models/                       # MongoDB Models
│   │   ├── User.js                      # User schema and methods
│   │   ├── Message.js                   # Message schema and methods
│   │   └── Report.js                    # Report schema and methods
│   ├── 📁 routes/                       # API Routes
│   │   ├── auth.js                      # Authentication endpoints
│   │   ├── messages.js                  # Message endpoints
│   │   └── admin.js                     # Admin endpoints
│   ├── 📁 middleware/                   # Custom Middleware
│   │   └── auth.js                      # JWT authentication middleware
│   ├── package.json                     # Backend dependencies
│   ├── server.js                        # Main server file
│   ├── Dockerfile                       # Backend Docker configuration
│   ├── healthcheck.js                   # Health check script
│   └── env.example                      # Environment variables template
│
├── 📁 frontend/                         # React.js Frontend
│   ├── 📁 src/
│   │   ├── 📁 components/               # Reusable Components
│   │   │   ├── ProtectedRoute.js        # Route protection component
│   │   │   └── Navbar.js                # Navigation component
│   │   ├── 📁 pages/                    # Page Components
│   │   │   ├── Login.js                 # Login page
│   │   │   ├── Signup.js                # Signup page
│   │   │   ├── Chat.js                  # Chat interface
│   │   │   ├── AdminDashboard.js        # Admin dashboard
│   │   │   └── Profile.js               # User profile page
│   │   ├── 📁 context/                  # React Context
│   │   │   ├── AuthContext.js           # Authentication context
│   │   │   └── SocketContext.js         # WebSocket context
│   │   ├── 📁 services/                 # API Services
│   │   │   ├── authService.js           # Authentication API calls
│   │   │   ├── messageService.js        # Message API calls
│   │   │   └── adminService.js          # Admin API calls
│   │   ├── 📁 utils/                    # Utility Functions
│   │   ├── App.js                       # Main App component
│   │   └── App.css                      # Global styles
│   ├── package.json                     # Frontend dependencies
│   ├── Dockerfile                       # Frontend Docker configuration
│   ├── nginx.conf                       # Nginx configuration
│   └── env.example                      # Environment variables template
│
├── 📁 ai-service/                       # Python Flask AI Service
│   ├── app.py                           # Main Flask application
│   ├── requirements.txt                 # Python dependencies
│   ├── Dockerfile                       # AI service Docker configuration
│   └── env.example                      # Environment variables template
│
├── 📁 scripts/                          # Utility Scripts
│   ├── setup.sh                         # Linux/Mac setup script
│   ├── setup.bat                        # Windows setup script
│   ├── dev.sh                           # Development mode script
│   ├── stop.sh                          # Stop services script
│   ├── logs.sh                          # View logs script
│   └── test.sh                          # Run tests script
│
├── docker-compose.yml                   # Docker Compose configuration
├── mongo-init.js                        # MongoDB initialization script
├── package.json                         # Root package.json
├── README.md                            # Comprehensive documentation
└── PROJECT_STRUCTURE.md                 # This file
```

## 🔧 Service Architecture

### Backend Service (Node.js/Express)
- **Port**: 5000
- **Database**: MongoDB
- **Authentication**: JWT tokens
- **Real-time**: Socket.io WebSockets
- **Security**: Helmet, CORS, Rate limiting

**Key Features:**
- User authentication and authorization
- Real-time message handling
- AI service integration
- Admin dashboard APIs
- Message moderation system

### Frontend Service (React.js)
- **Port**: 3000
- **UI Library**: Material-UI
- **State Management**: React Context
- **Real-time**: Socket.io client
- **Routing**: React Router

**Key Features:**
- Responsive design
- Real-time chat interface
- Admin dashboard
- User profile management
- Authentication flows

### AI Service (Python/Flask)
- **Port**: 5001
- **ML Framework**: Hugging Face Transformers
- **Model**: unitary/toxic-bert
- **Runtime**: PyTorch

**Key Features:**
- Text toxicity classification
- Batch processing
- Model health monitoring
- Confidence scoring

### Database (MongoDB)
- **Port**: 27017
- **Collections**: users, messages, reports
- **Indexes**: Optimized for queries
- **Validation**: Schema validation

## 🚀 Deployment Options

### 1. Docker Compose (Recommended)
```bash
docker-compose up -d
```

### 2. Manual Development Setup
```bash
# Start MongoDB
docker run -d -p 27017:27017 mongo:7.0

# Start AI Service
cd ai-service && python app.py

# Start Backend
cd backend && npm run dev

# Start Frontend
cd frontend && npm start
```

### 3. Production Deployment
- **Frontend**: Vercel, Netlify, or static hosting
- **Backend**: Heroku, Render, or cloud VMs
- **AI Service**: Cloud VMs with GPU support
- **Database**: MongoDB Atlas

## 📊 Data Flow

```
User Input → Frontend → Backend → AI Service → Classification → Backend → Database → Frontend → User
```

1. **User sends message** via React frontend
2. **Frontend** sends message to backend via WebSocket
3. **Backend** receives message and calls AI service
4. **AI Service** classifies message for toxicity
5. **Backend** stores message with classification in MongoDB
6. **Backend** broadcasts message to all connected clients
7. **Frontend** displays message with appropriate styling

## 🔒 Security Features

- **JWT Authentication** with secure token management
- **Password Hashing** using bcrypt
- **Rate Limiting** to prevent abuse
- **Input Validation** and sanitization
- **CORS Protection** for cross-origin requests
- **Helmet.js** for security headers
- **Role-based Access Control** (RBAC)

## 🧪 Testing Strategy

### Unit Tests
- Backend API endpoints
- Frontend components
- AI service classification

### Integration Tests
- Complete message flow
- Authentication flow
- Admin functionality

### End-to-End Tests
- User registration/login
- Message sending/receiving
- Admin moderation actions

## 📈 Performance Considerations

### Database Optimization
- Proper indexing on frequently queried fields
- Connection pooling
- Query optimization

### AI Service Optimization
- Model caching
- Batch processing
- GPU acceleration (when available)

### Frontend Optimization
- Code splitting
- Lazy loading
- Image optimization
- Caching strategies

## 🔄 Development Workflow

1. **Feature Development**
   - Create feature branch
   - Implement changes
   - Write tests
   - Update documentation

2. **Testing**
   - Run unit tests
   - Run integration tests
   - Manual testing

3. **Deployment**
   - Build production assets
   - Deploy to staging
   - Deploy to production

## 📚 Documentation

- **README.md**: Comprehensive setup and usage guide
- **API Documentation**: Inline code comments and examples
- **Component Documentation**: React component props and usage
- **Database Schema**: MongoDB collection structures

## 🛠️ Development Tools

- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Jest**: Testing framework
- **Docker**: Containerization
- **Git**: Version control

## 🚨 Troubleshooting

### Common Issues
1. **MongoDB Connection**: Check connection string and MongoDB status
2. **AI Service**: Verify model loading and Python dependencies
3. **WebSocket**: Check CORS settings and network connectivity
4. **Build Errors**: Clear node_modules and reinstall dependencies

### Debug Commands
```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs -f

# Test endpoints
curl http://localhost:5000/api/health
curl http://localhost:5001/health
```

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the documentation
3. Create a GitHub issue
4. Contact the development team

---

**This project structure provides a scalable, maintainable, and secure foundation for the AI Harassment Detection System.**
