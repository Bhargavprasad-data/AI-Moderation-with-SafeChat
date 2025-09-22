// Database adapter that can switch between MongoDB and file-based storage
const mongoose = require('mongoose');
const fileDB = require('./fileDB');

class DatabaseAdapter {
  constructor() {
    this.isMongoConnected = false;
    this.useFileDB = false;
  }

  async connect() {
    try {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/harassment_detection', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 3000, // 3 second timeout
        connectTimeoutMS: 5000, // 5 second timeout
      });
      
      this.isMongoConnected = true;
      this.useFileDB = false;
      console.log('✅ MongoDB connected successfully');
      return true;
    } catch (err) {
      console.log('⚠️  MongoDB not available, using file-based storage');
      console.log('💡 To use MongoDB:');
      console.log('   1. Install MongoDB: https://www.mongodb.com/try/download/community');
      console.log('   2. Or install Docker and run: docker run -d -p 27017:27017 mongo:7.0');
      console.log('');
      
      this.isMongoConnected = false;
      this.useFileDB = true;
      
      // Initialize file database
      await fileDB.initializeDefaultData();
      console.log('✅ File-based database initialized');
      return false;
    }
  }

  // User operations
  async createUser(userData) {
    if (this.useFileDB) {
      return await fileDB.createUser(userData);
    }
    // Use Mongoose models for MongoDB
    const User = require('../models/User');
    const user = new User(userData);
    return await user.save();
  }

  async findUser(query) {
    if (this.useFileDB) {
      return await fileDB.findUser(query);
    }
    const User = require('../models/User');
    return await User.findOne(query).select('-password');
  }

  async findUserWithPassword(query) {
    if (this.useFileDB) {
      return await fileDB.findUser(query);
    }
    const User = require('../models/User');
    return await User.findOne(query);
  }

  async updateUser(userId, updateData) {
    if (this.useFileDB) {
      return await fileDB.updateUser(userId, updateData);
    }
    const User = require('../models/User');
    return await User.findByIdAndUpdate(userId, updateData, { new: true });
  }

  async countUsers(query = {}) {
    if (this.useFileDB) {
      return await fileDB.countDocuments('users', query);
    }
    const User = require('../models/User');
    return await User.countDocuments(query);
  }

  // Message operations
  async createMessage(messageData) {
    if (this.useFileDB) {
      return await fileDB.createMessage(messageData);
    }
    const Message = require('../models/Message');
    const message = new Message(messageData);
    return await message.save();
  }

  async findMessages(query = {}, options = {}) {
    if (this.useFileDB) {
      const messages = await fileDB.findMessages(query);
      // Apply pagination
      if (options.limit) {
        const skip = options.skip || 0;
        return messages.slice(skip, skip + options.limit);
      }
      return messages;
    }
    const Message = require('../models/Message');
    return await Message.find(query)
      .populate('sender', 'username')
      .populate('reviewedBy', 'username')
      .sort({ createdAt: -1 })
      .limit(options.limit || 50)
      .skip(options.skip || 0);
  }

  async updateMessage(messageId, updateData) {
    if (this.useFileDB) {
      return await fileDB.updateMessage(messageId, updateData);
    }
    const Message = require('../models/Message');
    return await Message.findByIdAndUpdate(messageId, updateData, { new: true });
  }

  async deleteMessage(messageId) {
    if (this.useFileDB) {
      return await fileDB.deleteMessage(messageId);
    }
    const Message = require('../models/Message');
    return await Message.findByIdAndDelete(messageId);
  }

  async countMessages(query = {}) {
    if (this.useFileDB) {
      return await fileDB.countDocuments('messages', query);
    }
    const Message = require('../models/Message');
    return await Message.countDocuments(query);
  }

  // Report operations
  async createReport(reportData) {
    if (this.useFileDB) {
      return await fileDB.createReport(reportData);
    }
    const Report = require('../models/Report');
    const report = new Report(reportData);
    return await report.save();
  }

  async findReports(query = {}, options = {}) {
    if (this.useFileDB) {
      const reports = await fileDB.findReports(query);
      if (options.limit) {
        const skip = options.skip || 0;
        return reports.slice(skip, skip + options.limit);
      }
      return reports;
    }
    const Report = require('../models/Report');
    return await Report.find(query)
      .populate('reporter', 'username')
      .populate('reportedUser', 'username')
      .populate('assignedTo', 'username')
      .populate('resolvedBy', 'username')
      .populate('messageId', 'content')
      .sort({ createdAt: -1 })
      .limit(options.limit || 20)
      .skip(options.skip || 0);
  }

  async countReports(query = {}) {
    if (this.useFileDB) {
      return await fileDB.countDocuments('reports', query);
    }
    const Report = require('../models/Report');
    return await Report.countDocuments(query);
  }

  // Utility methods
  isConnected() {
    return this.isMongoConnected || this.useFileDB;
  }

  getDatabaseType() {
    return this.useFileDB ? 'file-based' : 'mongodb';
  }
}

module.exports = new DatabaseAdapter();
