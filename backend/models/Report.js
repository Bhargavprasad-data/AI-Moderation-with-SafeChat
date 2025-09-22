const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  messageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    required: true
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reportedUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reason: {
    type: String,
    enum: ['HARASSMENT', 'HATE_SPEECH', 'PROFANITY', 'THREAT', 'SPAM', 'OTHER'],
    required: true
  },
  description: {
    type: String,
    maxlength: 500,
    default: ''
  },
  status: {
    type: String,
    enum: ['PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'],
    default: 'PENDING'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  resolution: {
    type: String,
    enum: ['WARNING', 'MUTE', 'BAN', 'NO_ACTION'],
    default: null
  },
  resolutionNotes: {
    type: String,
    maxlength: 1000,
    default: ''
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reportedUser: 1, status: 1 });
reportSchema.index({ assignedTo: 1, status: 1 });

// Method to resolve report
reportSchema.methods.resolve = function(resolverId, resolution, notes = '') {
  this.status = 'RESOLVED';
  this.resolution = resolution;
  this.resolutionNotes = notes;
  this.resolvedBy = resolverId;
  this.resolvedAt = new Date();
  return this.save();
};

// Method to assign report
reportSchema.methods.assign = function(adminId) {
  this.assignedTo = adminId;
  this.status = 'INVESTIGATING';
  return this.save();
};

module.exports = mongoose.model('Report', reportSchema);
