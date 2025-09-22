const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply admin middleware to all routes
router.use(authenticateToken, requireAdmin);

// Get all flagged messages
router.get('/flagged-messages', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status || 'all';
    const q = (req.query.q || '').toLowerCase().trim();
    const label = (req.query.label || 'all').toUpperCase();

    let query = { flagged: true };
    if (status !== 'all') {
      query.reviewed = status === 'reviewed';
    }
    if (label !== 'ALL') {
      query.label = label;
    }

    const all = await db.findMessages(query, { limit, skip });
    const filtered = q
      ? all.filter(m => (m.content || '').toLowerCase().includes(q) || (m.senderName || '').toLowerCase().includes(q))
      : all;
    const messages = filtered.map(m => ({
      id: m._id || m.id,
      content: m.content,
      sender: m.senderName || m.sender,
      label: m.label,
      confidence: m.confidence || 0,
      flagged: true,
      reviewed: !!m.reviewed,
      reviewAction: m.reviewAction,
      adminNotes: m.adminNotes,
      timestamp: m.createdAt || m.timestamp
    }));
    const totalMessages = messages.length;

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
    console.error('Get flagged messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching flagged messages'
    });
  }
});

// Review a flagged message
router.post('/review/:messageId', [
  body('action')
    .isIn(['APPROVED', 'REJECTED'])
    .withMessage('Action must be either APPROVED or REJECTED'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes too long')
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

    const { action, notes = '' } = req.body;
    const messageId = req.params.messageId;

    if (db.getDatabaseType() === 'mongodb') {
      const MessageModel = require('../models/Message');
      const message = await MessageModel.findById(messageId);
      if (!message) {
        return res.status(404).json({ success: false, message: 'Message not found' });
      }
      if (!message.flagged) {
        return res.status(400).json({ success: false, message: 'Message is not flagged' });
      }
      await message.markAsReviewed(req.user._id, action, notes);
      return res.json({ success: true, message: `Message ${action.toLowerCase()} successfully`, data: { message } });
    } else {
      const updated = await db.updateMessage(messageId, {
        reviewed: true,
        reviewAction: action,
        adminNotes: notes,
        reviewedBy: req.user._id
      });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Message not found' });
      }
      return res.json({ success: true, message: `Message ${action.toLowerCase()} successfully`, data: { message: updated } });
    }

  } catch (error) {
    console.error('Review message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error reviewing message'
    });
  }
});

// Get all users with their stats
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // For fileDB, read all users from file
    const UserModel = require('../models/User');
    let users;
    if (db.getDatabaseType() === 'mongodb') {
      users = await UserModel.find({})
        .select('-password')
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip);
    } else {
      const fs = require('fs');
      const path = require('path');
      const file = path.join(__dirname, '../database/data/users.json');
      const raw = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
      users = raw.map(u => ({ ...u, id: u._id }));
    }

    // Get additional stats for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const messageCount = await db.countMessages({ sender: user._id || user.id });
        const flaggedCount = await db.countMessages({ sender: user._id || user.id, flagged: true });
        const reportCount = 0;

        return {
          ...user.toObject(),
          stats: {
            messageCount,
            flaggedCount,
            reportCount
          }
        };
      })
    );

    const totalUsers = users.length;

    res.json({
      success: true,
      data: {
        users: usersWithStats,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalUsers / limit),
          totalUsers,
          hasNext: page < Math.ceil(totalUsers / limit),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users'
    });
  }
});

// Mute/Unmute user
router.post('/users/:userId/mute', [
  body('duration')
    .optional()
    .isInt({ min: 1, max: 1440 })
    .withMessage('Duration must be between 1 and 1440 minutes'),
  body('reason')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Reason too long')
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

    const { duration = 60, reason = '' } = req.body;
    const userId = req.params.userId;

    const UserModel2 = require('../models/User');
    const user = await UserModel2.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot mute admin users'
      });
    }

    const muteExpiry = new Date();
    muteExpiry.setMinutes(muteExpiry.getMinutes() + duration);

    user.isMuted = true;
    user.muteExpiry = muteExpiry;
    await user.save();

    res.json({
      success: true,
      message: `User muted for ${duration} minutes`,
      data: {
        userId: user._id,
        username: user.username,
        muteExpiry: user.muteExpiry,
        reason
      }
    });

  } catch (error) {
    console.error('Mute user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error muting user'
    });
  }
});

// Unmute user
router.post('/users/:userId/unmute', async (req, res) => {
  try {
    const userId = req.params.userId;

    const UserModel3 = require('../models/User');
    const user = await UserModel3.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isMuted = false;
    user.muteExpiry = null;
    await user.save();

    res.json({
      success: true,
      message: 'User unmuted successfully',
      data: {
        userId: user._id,
        username: user.username
      }
    });

  } catch (error) {
    console.error('Unmute user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error unmuting user'
    });
  }
});

// Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalUsers = await db.countUsers ? await db.countUsers({}) : 0;
    const totalMessages = await db.countMessages({});
    const flaggedMessages = await db.countMessages({ flagged: true });
    const allMessagesToday = (await db.findMessages({})).filter(m => new Date(m.createdAt) >= today);
    const todayMessages = allMessagesToday.length;
    const todayFlagged = allMessagesToday.filter(m => m.flagged).length;
    const pendingReviews = await db.countMessages({ flagged: true, reviewed: false });
    const mutedUsers = 0;
    const topFlaggedUsers = [];

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalMessages,
          flaggedMessages,
          todayMessages,
          todayFlagged,
          pendingReviews,
          mutedUsers
        },
        topFlaggedUsers
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard data'
    });
  }
});

// Analytics - daily/weekly/monthly flagged counts and top abusive words
router.get('/analytics', async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0,0,0,0);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(startOfWeek.getDate() - 7);
    const startOfMonth = new Date(now);
    startOfMonth.setMonth(startOfMonth.getMonth() - 1);

    const all = await db.findMessages({});
    const flagged = all.filter(m => m.flagged);
    const daily = flagged.filter(m => new Date(m.createdAt || m.timestamp) >= startOfDay).length;
    const weekly = flagged.filter(m => new Date(m.createdAt || m.timestamp) >= startOfWeek).length;
    const monthly = flagged.filter(m => new Date(m.createdAt || m.timestamp) >= startOfMonth).length;

    const wordCounts = {};
    for (const m of flagged) {
      const words = (m.content || '').toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
      for (const w of words) {
        wordCounts[w] = (wordCounts[w] || 0) + 1;
      }
    }
    const commonWords = Object.entries(wordCounts)
      .sort((a,b) => b[1]-a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));

    const userCounts = {};
    for (const m of flagged) {
      const s = m.senderName || m.sender;
      userCounts[s] = (userCounts[s] || 0) + 1;
    }
    const topFlaggedUsers = Object.entries(userCounts)
      .sort((a,b) => b[1]-a[1])
      .slice(0, 10)
      .map(([username, count]) => ({ username, count }));

    res.json({ success: true, data: { daily, weekly, monthly, commonWords, topFlaggedUsers } });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching analytics' });
  }
});

// Admin action on user: warn/mute/block/reset
router.post('/users/:id/action', [
  body('action').isIn(['WARN','MUTE','BLOCK','UNBLOCK','RESET_WARNINGS']).withMessage('Invalid action'),
  body('duration').optional().isInt({ min: 1, max: 1440 }),
  body('reason').optional().isLength({ max: 200 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    const { action, duration = 60, reason = '' } = req.body;
    const userId = req.params.id;
    const UserModel = require('../models/User');
    const user = await UserModel.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin' && (action === 'BLOCK' || action === 'MUTE')) {
      return res.status(403).json({ success: false, message: 'Cannot mute/block admin users' });
    }

    let details = {};
    if (action === 'WARN') {
      user.warningCount = (user.warningCount || 0) + 1;
    } else if (action === 'RESET_WARNINGS') {
      user.warningCount = 0;
    } else if (action === 'MUTE') {
      const muteExpiry = new Date();
      muteExpiry.setMinutes(muteExpiry.getMinutes() + duration);
      user.isMuted = true;
      user.muteExpiry = muteExpiry;
      details = { duration };
    } else if (action === 'BLOCK') {
      user.isActive = false;
    } else if (action === 'UNBLOCK') {
      user.isActive = true;
    }
    await user.save();

    // Log action
    const fs = require('fs');
    const path = require('path');
    const logFile = path.join(__dirname, '../database/data/admin_logs.json');
    const logs = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : [];
    logs.push({
      id: Date.now(),
      admin: req.user.username,
      action,
      targetUser: user.username,
      details,
      reason,
      timestamp: new Date().toISOString()
    });
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));

    res.json({ success: true, message: 'Action applied', data: { user: { id: user._id, username: user.username, isActive: user.isActive, isMuted: user.isMuted, muteExpiry: user.muteExpiry, warningCount: user.warningCount } } });
  } catch (error) {
    console.error('User action error:', error);
    res.status(500).json({ success: false, message: 'Server error applying action' });
  }
});

// Get admin logs (JSON)
router.get('/logs', async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const logFile = path.join(__dirname, '../database/data/admin_logs.json');
    const logs = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : [];
    res.json({ success: true, data: { logs } });
  } catch (error) {
    console.error('Logs error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching logs' });
  }
});

// Export logs as CSV
router.get('/logs/export', async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const logFile = path.join(__dirname, '../database/data/admin_logs.json');
    const logs = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : [];
    const headers = ['timestamp','admin','action','targetUser','reason'];
    const rows = [headers.join(',')].concat(
      logs.map(l => [l.timestamp, l.admin, l.action, l.targetUser, (l.reason||'').replace(/,/g,';')].join(','))
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="admin_logs.csv"');
    res.send(rows.join('\n'));
  } catch (error) {
    console.error('Logs export error:', error);
    res.status(500).json({ success: false, message: 'Server error exporting logs' });
  }
});

// Get reports
router.get('/reports', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status || 'all';

    let query = {};
    if (status !== 'all') {
      query.status = status;
    }

    const reports = await Report.find(query)
      .populate('reporter', 'username')
      .populate('reportedUser', 'username')
      .populate('assignedTo', 'username')
      .populate('resolvedBy', 'username')
      .populate('messageId', 'content')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const totalReports = await Report.countDocuments(query);

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalReports / limit),
          totalReports,
          hasNext: page < Math.ceil(totalReports / limit),
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching reports'
    });
  }
});

module.exports = router;
