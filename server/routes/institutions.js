const express = require('express');
const { body, validationResult } = require('express-validator');
const Institution = require('../models/Institution');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Public list for registration (Punjab institutions & schools)
router.get('/public', async (req, res) => {
  try {
    const institutions = await Institution.find({
      isActive: true,
      'address.state': { $regex: 'Punjab', $options: 'i' }
    }).select('name type address.city');

    res.json({ institutions });
  } catch (error) {
    console.error('Public institutions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/institutions
// @desc    Create new institution
// @access  Private (Admin only)
router.post('/', auth, authorize('admin'), [
  body('name').notEmpty().withMessage('Institution name is required'),
  body('type').isIn(['school', 'college', 'university']).withMessage('Invalid institution type'),
  body('address.street').notEmpty().withMessage('Street address is required'),
  body('address.city').notEmpty().withMessage('City is required'),
  body('address.state').notEmpty().withMessage('State is required'),
  body('address.pincode').notEmpty().withMessage('Pincode is required'),
  body('contact.phone').notEmpty().withMessage('Phone number is required'),
  body('contact.email').isEmail().withMessage('Valid email is required'),
  body('principal.name').notEmpty().withMessage('Principal name is required'),
  body('principal.email').isEmail().withMessage('Valid principal email is required'),
  body('capacity.students').isNumeric().withMessage('Student capacity must be a number'),
  body('capacity.staff').isNumeric().withMessage('Staff capacity must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const institution = new Institution(req.body);
    await institution.save();

    res.status(201).json({
      message: 'Institution created successfully',
      institution
    });
  } catch (error) {
    console.error('Create institution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/institutions
// @desc    Get all institutions
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { search, type, state, page = 1, limit = 20 } = req.query;

    let query = { isActive: true };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'address.city': { $regex: search, $options: 'i' } },
        { 'address.state': { $regex: search, $options: 'i' } }
      ];
    }
    
    if (type) {
      query.type = type;
    }
    
    if (state) {
      query['address.state'] = { $regex: state, $options: 'i' };
    }

    const institutions = await Institution.find(query)
      .select('-emergencyContacts -localDisasterResponseTeam')
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Institution.countDocuments(query);

    res.json({
      institutions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get institutions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/institutions/:id
// @desc    Get specific institution
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const institution = await Institution.findById(req.params.id);

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    res.json({ institution });
  } catch (error) {
    console.error('Get institution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/institutions/:id
// @desc    Update institution
// @access  Private (Admin only)
router.put('/:id', auth, authorize('admin'), [
  body('name').optional().notEmpty().withMessage('Institution name cannot be empty'),
  body('type').optional().isIn(['school', 'college', 'university']).withMessage('Invalid institution type'),
  body('contact.email').optional().isEmail().withMessage('Valid email is required'),
  body('principal.email').optional().isEmail().withMessage('Valid principal email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const institution = await Institution.findById(req.params.id);

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    // Check if user belongs to this institution
    const user = await User.findById(req.userId);
    if (institution._id.toString() !== user.institution.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedInstitution = await Institution.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Institution updated successfully',
      institution: updatedInstitution
    });
  } catch (error) {
    console.error('Update institution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/institutions/:id/facilities
// @desc    Update institution facilities
// @access  Private (Admin only)
router.post('/:id/facilities', auth, authorize('admin'), [
  body('emergencyExits').isNumeric().withMessage('Emergency exits must be a number'),
  body('fireExtinguishers').isNumeric().withMessage('Fire extinguishers must be a number'),
  body('firstAidKits').isNumeric().withMessage('First aid kits must be a number'),
  body('hasEmergencyPlan').isBoolean().withMessage('Emergency plan status must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const institution = await Institution.findById(req.params.id);

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    // Check if user belongs to this institution
    const user = await User.findById(req.userId);
    if (institution._id.toString() !== user.institution.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update facilities
    Object.assign(institution.facilities, req.body);
    
    // Recalculate preparedness score
    institution.calculatePreparednessScore();
    await institution.save();

    res.json({
      message: 'Facilities updated successfully',
      facilities: institution.facilities,
      preparednessScore: institution.preparednessScore
    });
  } catch (error) {
    console.error('Update facilities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/institutions/:id/drill
// @desc    Record emergency drill
// @access  Private (Admin/Teacher only)
router.post('/:id/drill', auth, authorize('admin', 'teacher'), [
  body('drillType').notEmpty().withMessage('Drill type is required'),
  body('participants').isNumeric().withMessage('Participants count must be a number'),
  body('duration').isNumeric().withMessage('Duration must be a number'),
  body('notes').optional().isString().withMessage('Notes must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const institution = await Institution.findById(req.params.id);

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    // Check if user belongs to this institution
    const user = await User.findById(req.userId);
    if (institution._id.toString() !== user.institution.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { drillType, participants, duration, notes } = req.body;

    // Update last drill date
    institution.facilities.lastDrillDate = new Date();
    
    // Calculate next drill date based on frequency
    const nextDrillDate = new Date();
    switch (institution.settings.drillFrequency) {
      case 'monthly':
        nextDrillDate.setMonth(nextDrillDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextDrillDate.setMonth(nextDrillDate.getMonth() + 3);
        break;
      case 'semi_annually':
        nextDrillDate.setMonth(nextDrillDate.getMonth() + 6);
        break;
      case 'annually':
        nextDrillDate.setFullYear(nextDrillDate.getFullYear() + 1);
        break;
    }
    institution.facilities.nextDrillDate = nextDrillDate;

    // Recalculate preparedness score
    institution.calculatePreparednessScore();
    await institution.save();

    // Create drill record (you might want to create a separate Drill model)
    const drillRecord = {
      type: drillType,
      participants,
      duration,
      notes,
      conductedBy: req.userId,
      conductedAt: new Date(),
      institution: institution._id
    };

    res.json({
      message: 'Drill recorded successfully',
      drill: drillRecord,
      nextDrillDate: institution.facilities.nextDrillDate,
      preparednessScore: institution.preparednessScore
    });
  } catch (error) {
    console.error('Record drill error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
