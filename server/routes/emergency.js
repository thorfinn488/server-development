const express = require('express');
const { body, validationResult } = require('express-validator');
const EmergencyAlert = require('../models/EmergencyAlert');
const User = require('../models/User');
const Institution = require('../models/Institution');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/emergency/sos
// @desc    Send emergency SOS alert
// @access  Private
router.post('/sos', auth, [
  body('message').optional().isString().withMessage('Message must be a string'),
  body('location.latitude').isNumeric().withMessage('Latitude must be a number'),
  body('location.longitude').isNumeric().withMessage('Longitude must be a number'),
  body('emergencyType').isIn(['medical', 'fire', 'security', 'disaster', 'other']).withMessage('Invalid emergency type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.userId).populate('institution');
    const { message, location, emergencyType } = req.body;

    // Create emergency alert
    const alert = new EmergencyAlert({
      title: `Emergency SOS - ${emergencyType.toUpperCase()}`,
      message: message || `Emergency SOS activated by ${user.fullName}`,
      type: 'sos',
      severity: 'critical',
      institution: user.institution._id,
      location: {
        coordinates: {
          latitude: location.latitude,
          longitude: location.longitude
        }
      },
      createdBy: req.userId,
      instructions: [
        'Immediately contact emergency services',
        'Follow emergency protocols',
        'Ensure student safety',
        'Coordinate with disaster response team'
      ],
      actions: [
        {
          title: 'Contact Emergency Services',
          description: 'Call 108/100/101 immediately',
          priority: 'immediate'
        },
        {
          title: 'Alert Institution Admin',
          description: 'Notify principal and emergency coordinator',
          priority: 'immediate'
        },
        {
          title: 'Evacuate if Necessary',
          description: 'Follow evacuation procedures if safe to do so',
          priority: 'urgent'
        }
      ]
    });

    // Get all users in the institution for notification
    const affectedUsers = await User.find({
      institution: user.institution._id,
      isActive: true
    }).select('_id');

    alert.affectedUsers = affectedUsers.map(u => u._id);
    await alert.save();

    // Send notifications to parents if user is a student
    if (user.role === 'student' && user.parentEmail) {
      // This would integrate with email/SMS service
      alert.parentNotifications.push({
        parentEmail: user.parentEmail,
        sentAt: new Date(),
        status: 'sent'
      });
      await alert.save();
    }

    // Emit real-time alert
    // io.to(`institution-${user.institution._id}`).emit('emergency-sos', alert);

    res.status(201).json({
      message: 'Emergency SOS sent successfully',
      alertId: alert._id,
      status: 'active'
    });
  } catch (error) {
    console.error('SOS error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/emergency/active
// @desc    Get active emergency alerts
// @access  Private
router.get('/active', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    const activeAlerts = await EmergencyAlert.find({
      institution: user.institution,
      status: 'active',
      $or: [
        { type: 'sos' },
        { type: 'emergency' },
        { severity: 'critical' }
      ]
    })
    .populate('createdBy', 'firstName lastName role')
    .sort({ createdAt: -1 });

    res.json({
      alerts: activeAlerts,
      count: activeAlerts.length
    });
  } catch (error) {
    console.error('Get active emergencies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/emergency/:id/respond
// @desc    Respond to emergency alert
// @access  Private
router.post('/:id/respond', auth, [
  body('response').notEmpty().withMessage('Response is required'),
  body('status').isIn(['safe', 'evacuating', 'need_help', 'other']).withMessage('Invalid status'),
  body('location.latitude').isNumeric().withMessage('Latitude must be a number'),
  body('location.longitude').isNumeric().withMessage('Longitude must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { response, status, location } = req.body;
    const alert = await EmergencyAlert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Add response
    alert.responses.push({
      user: req.userId,
      response: `${status}: ${response}`,
      location
    });

    await alert.save();

    res.json({
      message: 'Response recorded successfully',
      totalResponses: alert.responses.length
    });
  } catch (error) {
    console.error('Respond to emergency error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/emergency/:id/resolve
// @desc    Resolve emergency alert (Admin/Teacher only)
// @access  Private
router.post('/:id/resolve', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    // Check if user has permission to resolve
    if (!['admin', 'teacher'].includes(user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    const alert = await EmergencyAlert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    if (alert.institution.toString() !== user.institution.toString()) {
      return res.status(403).json({ message: 'Not authorized for this institution' });
    }

    alert.status = 'resolved';
    await alert.save();

    res.json({
      message: 'Emergency resolved successfully',
      alert
    });
  } catch (error) {
    console.error('Resolve emergency error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/emergency/statistics
// @desc    Get emergency statistics for institution
// @access  Private
router.get('/statistics', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const { timeframe = '30' } = req.query; // days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    const stats = await EmergencyAlert.aggregate([
      {
        $match: {
          institution: user.institution,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalAlerts: { $sum: 1 },
          sosAlerts: { $sum: { $cond: [{ $eq: ['$type', 'sos'] }, 1, 0] } },
          emergencyAlerts: { $sum: { $cond: [{ $eq: ['$type', 'emergency'] }, 1, 0] } },
          criticalAlerts: { $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] } },
          resolvedAlerts: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          averageResponseTime: { $avg: '$acknowledgments.acknowledgedAt' }
        }
      }
    ]);

    const disasterTypeStats = await EmergencyAlert.aggregate([
      {
        $match: {
          institution: user.institution,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$disasterType',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overview: stats[0] || {
        totalAlerts: 0,
        sosAlerts: 0,
        emergencyAlerts: 0,
        criticalAlerts: 0,
        resolvedAlerts: 0,
        averageResponseTime: 0
      },
      disasterTypes: disasterTypeStats,
      timeframe: `${timeframe} days`
    });
  } catch (error) {
    console.error('Get emergency statistics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
