# AI-Enabled Real-Time Harassment & Abuse Detection System

A comprehensive full-stack MERN application that uses AI/NLP to detect harassment, bullying, and abusive messages in real-time. The system classifies chat messages as safe or toxic and takes appropriate moderation actions.

## 🚀 Features

### Core Functionality
- **Real-time Chat**: WebSocket-based instant messaging with Socket.io
- **AI-Powered Detection**: Uses Hugging Face Transformers (DistilBERT/RoBERTa) for toxicity classification
- **Automatic Moderation**: Flags toxic messages and takes moderation actions
- **Admin Dashboard**: Comprehensive admin panel for reviewing flagged content
- **User Management**: JWT-based authentication with role-based access control

### AI Classification Categories
- **SAFE**: Normal, non-toxic messages
- **HARASSMENT**: Harassment and bullying content
- **HATE_SPEECH**: Hate speech and discriminatory language
- **PROFANITY**: Profane and inappropriate language
- **THREAT**: Threatening or violent content

### Moderation Actions
- **Warning System**: Automatic warnings for flagged content
- **Message Flagging**: Toxic messages are flagged and hidden pending review
- **User Muting**: Temporary muting of users who violate guidelines
- **Admin Review**: Manual review and approval/rejection of flagged content

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React.js      │    │   Node.js       │    │   Python        │
│   Frontend      │◄──►│   Express.js    │◄──►│   Flask         │
│   (Port 3000)   │    │   Backend       │    │   AI Service    │
│                 │    │   (Port 5000)   │    │   (Port 5001)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         │              ┌─────────────────┐              │
         └─────────────►│   MongoDB       │◄─────────────┘
                        │   Database      │
                        │   (Port 27017)  │
                        └─────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **React.js** - Modern UI framework
- **Material-UI** - Component library for beautiful UI
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client for API calls
- **React Router** - Client-side routing

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - WebSocket server
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### AI Service
- **Python** - AI/ML runtime
- **Flask** - Web framework
- **Hugging Face Transformers** - Pre-trained models
- **PyTorch** - Deep learning framework
- **unitary/toxic-bert** - Toxicity detection model

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Web server for production frontend

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **Python** (v3.11 or higher)
- **MongoDB** (v7.0 or higher)
- **Docker** (optional, for containerized deployment)
- **Git**

## 🚀 Quick Start

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-harassment-detection-system
   ```

2. **Start all services with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - AI Service: http://localhost:5001
   - MongoDB: mongodb://localhost:27017

### Option 2: Manual Setup

1. **Clone and setup**
   ```bash
   git clone <repository-url>
   cd ai-harassment-detection-system
   npm run install-all
   ```

2. **Configure environment variables**
   ```bash
   # Backend
   cp backend/env.example backend/.env
   # Edit backend/.env with your configuration
   
   # AI Service
   cp ai-service/env.example ai-service/.env
   # Edit ai-service/.env with your configuration
   
   # Frontend
   cp frontend/env.example frontend/.env
   # Edit frontend/.env with your configuration
   ```

3. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   
   # Or install MongoDB locally
   # Follow MongoDB installation guide for your OS
   ```

4. **Start all services**
   ```bash
   # Terminal 1: Start AI Service
   cd ai-service
   python app.py
   
   # Terminal 2: Start Backend
   cd backend
   npm run dev
   
   # Terminal 3: Start Frontend
   cd frontend
   npm start
   ```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/harassment_detection
JWT_SECRET=your_jwt_secret_key_here
AI_SERVICE_URL=http://localhost:5001
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

#### AI Service (.env)
```env
PORT=5001
FLASK_ENV=development
MODEL_NAME=unitary/toxic-bert
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Message Endpoints
- `GET /api/messages` - Get chat history
- `POST /api/messages` - Send a message
- `GET /api/messages/my-messages` - Get user's messages
- `GET /api/messages/flagged` - Get flagged messages
- `DELETE /api/messages/:id` - Delete a message

### Admin Endpoints
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/flagged-messages` - Get all flagged messages
- `POST /api/admin/review/:id` - Review a flagged message
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users/:id/mute` - Mute a user
- `POST /api/admin/users/:id/unmute` - Unmute a user

### AI Service Endpoints
- `GET /health` - Health check
- `POST /classify` - Classify text for toxicity
- `POST /batch_classify` - Batch classify multiple texts
- `GET /model_info` - Get model information

## 🎯 Usage

### For Regular Users
1. **Sign up/Login** to the platform
2. **Join the chat** and start sending messages
3. **Messages are automatically analyzed** by AI for toxicity
4. **Flagged messages** are hidden until admin review
5. **View your profile** to see warning count and flagged messages

### For Administrators
1. **Access admin dashboard** at `/admin`
2. **Review flagged messages** and take appropriate actions
3. **Monitor user activity** and statistics
4. **Mute/unmute users** as needed
5. **Override AI decisions** when necessary

## 🔒 Security Features

- **JWT Authentication** with secure token management
- **Password Hashing** using bcrypt with salt rounds
- **Rate Limiting** to prevent abuse
- **Input Validation** and sanitization
- **CORS Protection** for cross-origin requests
- **Helmet.js** for security headers
- **Role-based Access Control** (RBAC)

## 📊 Monitoring & Analytics

### Dashboard Metrics
- Total users and messages
- Flagged message statistics
- Daily activity metrics
- Top flagged users
- Pending reviews count

### Real-time Monitoring
- WebSocket connection status
- AI service health checks
- Database connection monitoring
- Error logging and tracking

## 🧪 Testing

### Run Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# AI Service tests
cd ai-service
python -m pytest
```

### Test Coverage
```bash
# Backend coverage
cd backend
npm run test:coverage

# Frontend coverage
cd frontend
npm run test:coverage
```

## 🚀 Deployment

### Production Deployment

1. **Build the application**
   ```bash
   # Frontend
   cd frontend
   npm run build
   
   # Backend
   cd backend
   npm run build
   ```

2. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Environment Configuration**
   - Set production environment variables
   - Configure MongoDB Atlas for production
   - Set up SSL certificates
   - Configure reverse proxy (Nginx)

### Cloud Deployment Options

#### Heroku
```bash
# Install Heroku CLI
# Create Heroku apps for each service
heroku create harassment-detection-backend
heroku create harassment-detection-frontend
heroku create harassment-detection-ai

# Deploy each service
git subtree push --prefix backend heroku-backend main
git subtree push --prefix frontend heroku-frontend main
git subtree push --prefix ai-service heroku-ai main
```

#### Render
- Deploy backend as a Web Service
- Deploy frontend as a Static Site
- Deploy AI service as a Web Service
- Use MongoDB Atlas for database

#### AWS/GCP/Azure
- Use container services (ECS, GKE, AKS)
- Set up load balancers
- Configure auto-scaling
- Use managed databases

## 🔧 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   ```bash
   # Check if MongoDB is running
   docker ps | grep mongo
   
   # Check connection string
   echo $MONGODB_URI
   ```

2. **AI Service Not Responding**
   ```bash
   # Check AI service logs
   docker logs harassment-detection-ai
   
   # Test AI service directly
   curl http://localhost:5001/health
   ```

3. **WebSocket Connection Issues**
   ```bash
   # Check Socket.io configuration
   # Verify CORS settings
   # Check firewall settings
   ```

4. **Frontend Build Errors**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   
   # Check environment variables
   cat .env
   ```

### Performance Optimization

1. **Database Indexing**
   - Ensure proper indexes are created
   - Monitor query performance
   - Use MongoDB Compass for analysis

2. **AI Model Optimization**
   - Use GPU acceleration when available
   - Implement model caching
   - Consider model quantization

3. **Frontend Optimization**
   - Enable gzip compression
   - Implement lazy loading
   - Use CDN for static assets

## 📈 Future Enhancements

### Planned Features
- **Multi-language Support** - Support for multiple languages
- **Advanced Analytics** - Detailed reporting and insights
- **Machine Learning Improvements** - Fine-tuned models
- **Mobile App** - React Native mobile application
- **Integration APIs** - Third-party platform integrations
- **Advanced Moderation** - Image and video content analysis

### Scalability Improvements
- **Microservices Architecture** - Break down into smaller services
- **Message Queues** - Redis/RabbitMQ for async processing
- **Caching Layer** - Redis for improved performance
- **Load Balancing** - Multiple instances with load balancer
- **Database Sharding** - Horizontal database scaling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow ESLint and Prettier configurations
- Write comprehensive tests
- Update documentation
- Follow semantic versioning

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Hugging Face** for providing pre-trained toxicity detection models
- **Material-UI** for the comprehensive component library
- **Socket.io** for real-time communication capabilities
- **MongoDB** for the flexible database solution
- **React** and **Node.js** communities for excellent documentation

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation
- Review the troubleshooting section
- Contact the development team

---

**Built with ❤️ for creating safer online communities**
