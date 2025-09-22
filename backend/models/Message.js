const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: 1000
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  label: {
    type: String,
    enum: ['SAFE', 'HARASSMENT', 'HATE_SPEECH', 'PROFANITY', 'THREAT'],
    default: 'SAFE'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0
  },
  flagged: {
    type: Boolean,
    default: false
  },
  reviewed: {
    type: Boolean,
    default: false
  },
  reviewAction: {
    type: String,
    enum: ['APPROVED', 'REJECTED', 'PENDING'],
    default: 'PENDING'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  reviewedAt: {
    type: Date,
    default: null
  },
  adminNotes: {
    type: String,
    maxlength: 500,
    default: ''
  },
  room: {
    type: String,
    default: 'general'
  },
  isVisible: {
    type: Boolean,
    default: true
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for efficient queries
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ flagged: 1, reviewed: 1 });
messageSchema.index({ label: 1, confidence: -1 });

// Virtual for formatted timestamp
messageSchema.virtual('formattedTimestamp').get(function() {
  return this.createdAt.toLocaleString();
});

// Method to mark as reviewed
messageSchema.methods.markAsReviewed = function(reviewerId, action, notes = '') {
  this.reviewed = true;
  this.reviewAction = action;
  this.reviewedBy = reviewerId;
  this.reviewedAt = new Date();
  this.adminNotes = notes;
  
  // If approved, make message visible
  if (action === 'APPROVED') {
    this.isVisible = true;
  } else if (action === 'REJECTED') {
    this.isVisible = false;
  }
  
  return this.save();
};

module.exports = mongoose.model('Message', messageSchema);
