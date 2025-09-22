const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../database');
const { authenticateToken, checkNotMuted } = require('../middleware/auth');

const router = express.Router();
// Archive all messages for the current user (start new chat)
router.delete('/my-messages', authenticateToken, async (req, res) => {
  try {
    const all = await db.findMessages({ sender: req.user._id, isArchived: false });
    for (const m of all) {
      await db.updateMessage(m._id || m.id, { isArchived: true });
    }
    res.json({ success: true, message: 'Your chat history has been archived' });
  } catch (error) {
    console.error('Clear my messages error:', error);
    res.status(500).json({ success: false, message: 'Server error clearing messages' });
  }
});

// Get chat history
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // For Mongo we would query; for fileDB we will read and filter
    const allMessages = await db.findMessages({ isVisible: true, sender: req.user._id, isArchived: false }, { limit, skip });
    const totalMessages = await db.countMessages({ isVisible: true, sender: req.user._id, isArchived: false });

    res.json({
      success: true,
      data: {
        messages: allMessages.reverse(), // Show oldest first
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalMessages / limit),
          totalMessages,
          hasNext: page < Math.ceil(totalMessages / limit),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching messages'
    });
  }
});

// Send a message (for testing without WebSocket)
router.post('/', authenticateToken, checkNotMuted, [
  body('content')
    .notEmpty()
    .withMessage('Message content is required')
    .isLength({ max: 1000 })
    .withMessage('Message too long (max 1000 characters)'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { content } = req.body;
    // Classify with fallback
    const axios = require('axios');
    let label = 'SAFE';
    let confidence = 0.0;
    try {
      const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/classify`, { text: content });
      label = aiResponse.data.label;
      confidence = aiResponse.data.confidence;
    } catch (e) {
      // leave SAFE fallback
    }

    // Create message document via adapter
    const isNonSafe = label !== 'SAFE';
    const message = await db.createMessage({
      content,
      sender: req.user._id,
      senderName: req.user.username,
      label,
      confidence,
      flagged: isNonSafe,
      isVisible: !isNonSafe
    });

    // If flagged, increment user warning count
    if (message.flagged) {
      const currentWarnings = (req.user.warningCount || 0) + 1;
      await db.updateUser(req.user._id, { warningCount: currentWarnings });
    }

    res.json({
      success: true,
      message: 'Message sent successfully',
      data: {
        message: {
          id: message._id,
          content: message.content,
          sender: message.senderName,
          label: message.label,
          confidence: message.confidence,
          flagged: message.flagged,
          isVisible: message.isVisible,
          timestamp: message.createdAt || message.timestamp || new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sending message'
    });
  }
});

// Get user's own messages
router.get('/my-messages', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const messages = await db.findMessages({ sender: req.user._id, isArchived: false }, { limit, skip });
    const totalMessages = await db.countMessages({ sender: req.user._id, isArchived: false });

    res.json({
      success: true,
      data: {
        messages,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalMessages / limit),
          totalMessages,
          hasNext: page < Math.ceil(totalMessages / limit),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get user messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user messages'
    });
  }
});

// Get flagged messages (for regular users to see their own flagged messages)
router.get('/flagged', authenticateToken, async (req, res) => {
  try {
    const messages = await db.findMessages({ sender: req.user._id, flagged: true }, { limit: 20 });

    res.json({
      success: true,
      data: { messages }
    });

  } catch (error) {
    console.error('Get flagged messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching flagged messages'
    });
  }
});

// Delete own message
router.delete('/:messageId', authenticateToken, async (req, res) => {
  try {
    const all = await db.findMessages({});
    const mine = all.find(m => (m._id === req.params.messageId || m.id === req.params.messageId) && (m.sender === req.user._id));
    if (!mine) {
      return res.status(404).json({ success: false, message: 'Message not found or not authorized to delete' });
    }
    await db.deleteMessage ? db.deleteMessage(req.params.messageId) : null;

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting message'
    });
  }
});

module.exports = router;
