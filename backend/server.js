const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const messageRoutes = require('./routes/messages');
const adminRoutes = require('./routes/admin');
const { authenticateToken } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Database connection with fallback to file-based storage
const db = require('./database');

const connectToDatabase = async () => {
  try {
    await db.connect();
    console.log(`✅ Database connected successfully (${db.getDatabaseType()})`);
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    console.log('🔄 Retrying connection in 5 seconds...');
    setTimeout(connectToDatabase, 5000);
  }
};

// Start database connection
connectToDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Socket.io connection handling
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }
  
  const jwt = require('jsonwebtoken');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    socket.username = decoded.username;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log(`User ${socket.username} connected`);
  // no rooms; broadcast to all
  
  // simple classifier with SAFE fallback if AI service is unavailable
  const classifyText = async (text) => {
    const axios = require('axios');
    try {
      const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/classify`, { text });
      return { label: aiResponse.data.label, confidence: aiResponse.data.confidence };
    } catch (e) {
      return { label: 'SAFE', confidence: 0.0 };
    }
  };

  // simple assistant reply generator (rule-based)
  const generateAssistantReply = (text, moderationLabel) => {
    const lower = (text || '').toLowerCase();
    if (moderationLabel && moderationLabel !== 'SAFE') {
      return "Let's keep our chat respectful. That message looks harmful. Try rephrasing without abusive language.";
    }
    if (/(hello|hi|hey)\b/.test(lower)) return 'Hello! How can I help you today?';
    if (/help|support|assist/.test(lower)) return 'Sure — tell me what you need help with, and I will guide you.';
    if (/thank(s)?/.test(lower)) return "You're welcome!";
    if (/time\b/.test(lower)) return `The current time is ${new Date().toLocaleTimeString()}.`;
    if (/date\b/.test(lower)) return `Today is ${new Date().toLocaleDateString()}.`;
    if (/joke|funny/.test(lower)) return 'Here is a light joke: Why did the developer go broke? Because they used up all their cache!';
    return 'Got it. Could you share a bit more detail so I can give a better answer?';
  };

  socket.on('send_message', async (data) => {
    try {
      const db = require('./database');
      
      // Classify text with fallback
      const { label, confidence } = await classifyText(data.message);
      
      // Create message via adapter
      const isNonSafe = label !== 'SAFE';
      const newMessage = await db.createMessage({
        content: data.message,
        sender: socket.userId,
        senderName: socket.username,
        label: label,
        confidence: confidence,
        flagged: isNonSafe,
        isVisible: !isNonSafe,
        timestamp: new Date()
      });
      
      // Emit user message back only to the sender (private)
      io.to(socket.id).emit('new_message', {
        id: newMessage._id,
        content: data.message,
        sender: socket.username,
        label: label,
        confidence: confidence,
        flagged: newMessage.flagged,
        timestamp: newMessage.timestamp || new Date().toISOString()
      });

      // If flagged, increment user's warning count and notify client
      if (newMessage.flagged) {
        try {
          const db = require('./database');
          const updated = await db.updateUser(socket.userId, { warningCount: (req?.user?.warningCount || 0) + 1 });
        } catch {}
        io.to(socket.id).emit('user_updated', { field: 'warningCount' });
      }

      // Generate assistant reply and send back
      const assistantText = generateAssistantReply(data.message, label);
      const assistantMsg = await db.createMessage({
        content: assistantText,
        sender: socket.userId,
        senderName: 'Assistant',
        label: 'SAFE',
        confidence: 0,
        flagged: false,
        isVisible: true,
        timestamp: new Date()
      });
      io.to(socket.id).emit('new_message', {
        id: assistantMsg._id,
        content: assistantText,
        sender: 'Assistant',
        label: 'SAFE',
        confidence: 0,
        flagged: false,
        timestamp: assistantMsg.timestamp || new Date().toISOString()
      });
      
      // If message is flagged, notify admins
      if (newMessage.flagged) {
        io.to('admin').emit('flagged_message', {
          id: newMessage._id,
          content: data.message,
          sender: socket.username,
          label: label,
          confidence: confidence,
          timestamp: newMessage.timestamp || new Date().toISOString()
        });
      }
      
    } catch (error) {
      console.error('Error processing message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });
  
  socket.on('join_admin', () => {
    socket.join('admin');
  });
  
  socket.on('disconnect', () => {
    console.log(`User ${socket.username} disconnected`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
