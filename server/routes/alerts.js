const express = require('express');
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const EmergencyAlert = require('../models/EmergencyAlert');
const Institution = require('../models/Institution');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/alerts/weather
// @desc    Get weather alerts for institution location
// @access  Private
router.get('/weather', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('institution');
    const institution = user.institution;

    if (!institution.coordinates.latitude || !institution.coordinates.longitude) {
      return res.status(400).json({ message: 'Institution location not configured' });
    }

    const { lat, lon } = institution.coordinates;
    const weatherApiKey = process.env.WEATHER_API_KEY;
    
    if (!weatherApiKey) {
      return res.status(500).json({ message: 'Weather API not configured' });
    }

    // Get current weather and alerts
    const weatherResponse = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${weatherApiKey}&units=metric`
    );

    const alertsResponse = await axios.get(
      `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,daily&appid=${weatherApiKey}`
    );

    const weather = weatherResponse.data;
    const alerts = alertsResponse.data.alerts || [];

    // Process weather data for disaster preparedness
    const weatherAlerts = [];
    
    // Check for extreme weather conditions
    if (weather.main.temp > 40) {
      weatherAlerts.push({
        type: 'heatwave',
        severity: 'high',
        message: 'Extreme heat warning - Temperature above 40°C',
        recommendations: [
          'Stay indoors during peak hours',
          'Drink plenty of water',
          'Wear light clothing',
          'Avoid strenuous activities'
        ]
      });
    }

    if (weather.wind.speed > 15) {
      weatherAlerts.push({
        type: 'strong_wind',
        severity: 'medium',
        message: 'Strong wind warning - Wind speed above 15 m/s',
        recommendations: [
          'Secure loose objects',
          'Avoid outdoor activities',
          'Stay away from trees and power lines'
        ]
      });
    }

    if (weather.rain && weather.rain['1h'] > 20) {
      weatherAlerts.push({
        type: 'heavy_rain',
        severity: 'high',
        message: 'Heavy rainfall warning - Risk of flooding',
        recommendations: [
          'Avoid low-lying areas',
          'Do not walk through floodwater',
          'Stay informed about evacuation routes'
        ]
      });
    }

    res.json({
      current: {
        temperature: weather.main.temp,
        humidity: weather.main.humidity,
        windSpeed: weather.wind.speed,
        description: weather.weather[0].description,
        icon: weather.weather[0].icon
      },
      alerts: [...weatherAlerts, ...alerts],
      location: {
        name: weather.name,
        country: weather.sys.country
      }
    });
  } catch (error) {
    console.error('Weather alerts error:', error);
    res.status(500).json({ message: 'Failed to fetch weather data' });
  }
});

// @route   GET /api/alerts/ndma
// @desc    Get NDMA alerts and guidelines
// @access  Private
router.get('/ndma', auth, async (req, res) => {
  try {
    const { disasterType, region } = req.query;
    
    // Mock NDMA data - in real implementation, this would call NDMA API
    const ndmaAlerts = [
      {
        id: 1,
        title: 'Cyclone Warning for Coastal Areas',
        message: 'Cyclone alert issued for coastal regions. Schools advised to remain closed.',
        severity: 'high',
        disasterType: 'cyclone',
        region: 'coastal',
        issuedAt: new Date(),
        validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
        guidelines: [
          'Evacuate to safe shelters',
          'Secure all loose objects',
          'Stay away from windows',
          'Keep emergency supplies ready'
        ]
      },
      {
        id: 2,
        title: 'Earthquake Preparedness Guidelines',
        message: 'Regular earthquake drills recommended for all educational institutions.',
        severity: 'medium',
        disasterType: 'earthquake',
        region: 'all',
        issuedAt: new Date(),
        guidelines: [
          'Conduct monthly earthquake drills',
          'Identify safe spots in each classroom',
          'Practice drop, cover, and hold on',
          'Maintain emergency supplies'
        ]
      }
    ];

    let filteredAlerts = ndmaAlerts;
    
    if (disasterType) {
      filteredAlerts = filteredAlerts.filter(alert => 
        alert.disasterType === disasterType || alert.disasterType === 'all'
      );
    }
    
    if (region) {
      filteredAlerts = filteredAlerts.filter(alert => 
        alert.region === region || alert.region === 'all'
      );
    }

    res.json({
      alerts: filteredAlerts,
      total: filteredAlerts.length
    });
  } catch (error) {
    console.error('NDMA alerts error:', error);
    res.status(500).json({ message: 'Failed to fetch NDMA alerts' });
  }
});

// @route   GET /api/alerts/institution
// @desc    Get institution-specific alerts
// @access  Private
router.get('/institution', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const { status = 'active', limit = 20 } = req.query;

    let query = { institution: user.institution };
    if (status !== 'all') {
      query.status = status;
    }

    const alerts = await EmergencyAlert.find(query)
      .populate('createdBy', 'firstName lastName role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      alerts,
      total: alerts.length
    });
  } catch (error) {
    console.error('Institution alerts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/alerts/institution
// @desc    Create new institution alert
// @access  Private (Admin/Teacher only)
router.post('/institution', auth, authorize('admin', 'teacher'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('message').notEmpty().withMessage('Message is required'),
  body('type').isIn(['weather', 'disaster', 'drill', 'emergency', 'sos', 'system']).withMessage('Invalid alert type'),
  body('severity').isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid severity level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.userId);
    const {
      title,
      message,
      type,
      severity,
      disasterType,
      instructions,
      actions,
      expiresAt
    } = req.body;

    // Get all users in the institution
    const affectedUsers = await User.find({
      institution: user.institution,
      isActive: true
    }).select('_id');

    const alert = new EmergencyAlert({
      title,
      message,
      type,
      severity,
      disasterType,
      institution: user.institution,
      affectedUsers: affectedUsers.map(u => u._id),
      instructions,
      actions,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      createdBy: req.userId
    });

    await alert.save();

    // Emit real-time alert (this would be handled by socket.io)
    // io.to(`institution-${user.institution}`).emit('emergency-notification', alert);

    res.status(201).json({
      message: 'Alert created successfully',
      alert
    });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/alerts/:id/acknowledge
// @desc    Acknowledge an alert
// @access  Private
router.post('/:id/acknowledge', auth, [
  body('response').optional().isString().withMessage('Response must be a string')
], async (req, res) => {
  try {
    const { response } = req.body;
    const alert = await EmergencyAlert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Check if user is affected by this alert
    const isAffected = alert.affectedUsers.some(userId => 
      userId.toString() === req.userId.toString()
    );

    if (!isAffected) {
      return res.status(403).json({ message: 'You are not affected by this alert' });
    }

    // Check if already acknowledged
    const alreadyAcknowledged = alert.acknowledgments.some(ack => 
      ack.user.toString() === req.userId.toString()
    );

    if (alreadyAcknowledged) {
      return res.status(400).json({ message: 'Alert already acknowledged' });
    }

    // Add acknowledgment
    alert.acknowledgments.push({
      user: req.userId,
      response
    });

    // Update status
    alert.updateStatus();
    await alert.save();

    res.json({
      message: 'Alert acknowledged successfully',
      acknowledgmentRate: alert.getAcknowledgmentRate()
    });
  } catch (error) {
    console.error('Acknowledge alert error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/alerts/:id/respond
// @desc    Respond to an alert
// @access  Private
router.post('/:id/respond', auth, [
  body('response').notEmpty().withMessage('Response is required'),
  body('location.latitude').isNumeric().withMessage('Latitude must be a number'),
  body('location.longitude').isNumeric().withMessage('Longitude must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { response, location } = req.body;
    const alert = await EmergencyAlert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Add response
    alert.responses.push({
      user: req.userId,
      response,
      location
    });

    await alert.save();

    res.json({
      message: 'Response recorded successfully',
      totalResponses: alert.responses.length
    });
  } catch (error) {
    console.error('Respond to alert error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
