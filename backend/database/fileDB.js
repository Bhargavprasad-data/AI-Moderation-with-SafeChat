// Simple file-based database for development when MongoDB is not available
const fs = require('fs');
const path = require('path');

class FileDatabase {
  constructor() {
    this.dataDir = path.join(__dirname, 'data');
    this.ensureDataDir();
  }

  ensureDataDir() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  getFilePath(collection) {
    return path.join(this.dataDir, `${collection}.json`);
  }

  readCollection(collection) {
    const filePath = this.getFilePath(collection);
    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
      }
      return [];
    } catch (error) {
      console.error(`Error reading collection ${collection}:`, error);
      return [];
    }
  }

  writeCollection(collection, data) {
    const filePath = this.getFilePath(collection);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error(`Error writing collection ${collection}:`, error);
      return false;
    }
  }

  // User operations
  async createUser(userData) {
    const users = this.readCollection('users');
    
    // Hash password if provided
    let hashedPassword = userData.password;
    if (userData.password) {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(12);
      hashedPassword = await bcrypt.hash(userData.password, salt);
    }
    
    const newUser = {
      _id: this.generateId(),
      ...userData,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    users.push(newUser);
    this.writeCollection('users', users);
    return newUser;
  }

  async findUser(query) {
    const users = this.readCollection('users');
    return users.find(user => {
      if (query.username && user.username === query.username) return true;
      if (query.email && user.email === query.email) return true;
      if (query._id && user._id === query._id) return true;
      return false;
    });
  }

  async updateUser(userId, updateData) {
    const users = this.readCollection('users');
    const userIndex = users.findIndex(user => user._id === userId);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updateData, updatedAt: new Date().toISOString() };
      this.writeCollection('users', users);
      return users[userIndex];
    }
    return null;
  }

  // Message operations
  async createMessage(messageData) {
    const messages = this.readCollection('messages');
    const newMessage = {
      _id: this.generateId(),
      ...messageData,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    messages.push(newMessage);
    this.writeCollection('messages', messages);
    return newMessage;
  }

  async findMessages(query = {}) {
    let messages = this.readCollection('messages');
    
    // Apply filters
    // Exclude archived by default
    if (query.isArchived === undefined) {
      messages = messages.filter(msg => msg.isArchived !== true);
    }
    if (query.isArchived !== undefined) {
      messages = messages.filter(msg => (msg.isArchived === !!query.isArchived));
    }
    if (query.sender) {
      messages = messages.filter(msg => msg.sender === query.sender);
    }
    if (query.flagged !== undefined) {
      messages = messages.filter(msg => msg.flagged === query.flagged);
    }
    if (query.isVisible !== undefined) {
      messages = messages.filter(msg => msg.isVisible === query.isVisible);
    }
    // rooms removed from filtering for global thread
    
    // Sort by creation date (newest first)
    messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return messages;
  }

  async updateMessage(messageId, updateData) {
    const messages = this.readCollection('messages');
    const messageIndex = messages.findIndex(msg => msg._id === messageId);
    if (messageIndex !== -1) {
      messages[messageIndex] = { ...messages[messageIndex], ...updateData, updatedAt: new Date().toISOString() };
      this.writeCollection('messages', messages);
      return messages[messageIndex];
    }
    return null;
  }

  async deleteMessage(messageId) {
    const messages = this.readCollection('messages');
    const filteredMessages = messages.filter(msg => msg._id !== messageId);
    this.writeCollection('messages', filteredMessages);
    return true;
  }

  // Report operations
  async createReport(reportData) {
    const reports = this.readCollection('reports');
    const newReport = {
      _id: this.generateId(),
      ...reportData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    reports.push(newReport);
    this.writeCollection('reports', reports);
    return newReport;
  }

  async findReports(query = {}) {
    let reports = this.readCollection('reports');
    
    if (query.status) {
      reports = reports.filter(report => report.status === query.status);
    }
    
    reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return reports;
  }

  // Utility methods
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  async countDocuments(collection, query = {}) {
    const data = this.readCollection(collection);
    if (Object.keys(query).length === 0) {
      return data.length;
    }
    
    return data.filter(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    }).length;
  }

  // Initialize with default admin user
  async initializeDefaultData() {
    const users = this.readCollection('users');
    const bcrypt = require('bcryptjs');
    const adminIndex = users.findIndex(u => u.username === 'admin');

    if (adminIndex === -1) {
      const salt = await bcrypt.genSalt(12);
      const hashed = await bcrypt.hash('admin123', salt);

      const adminUser = {
        _id: this.generateId(),
        username: 'admin',
        email: 'admin@example.com',
        password: hashed, // password: admin123
        role: 'admin',
        isActive: true,
        warningCount: 0,
        isMuted: false,
        muteExpiry: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      users.push(adminUser);
      this.writeCollection('users', users);
      console.log('✅ Default admin user ensured');
    } else {
      // If admin exists and password is not hashed, hash it
      const adminUser = users[adminIndex];
      if (typeof adminUser.password === 'string' && !adminUser.password.startsWith('$2')) {
        const salt = await bcrypt.genSalt(12);
        adminUser.password = await bcrypt.hash(adminUser.password || 'admin123', salt);
        adminUser.updatedAt = new Date().toISOString();
        users[adminIndex] = adminUser;
        this.writeCollection('users', users);
        console.log('🔐 Secured existing admin password (hashed).');
      }
    }
  }
}

module.exports = new FileDatabase();
