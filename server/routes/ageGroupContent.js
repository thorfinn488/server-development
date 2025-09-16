const express = require('express');
const { body, validationResult } = require('express-validator');
const AgeGroupContent = require('../models/AgeGroupContent');
const AgeGroupContentService = require('../services/ageGroupContentService');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/age-group-content
// @desc    Get age-appropriate content for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { disasterType, region, ageGroup } = req.query;
    const user = await User.findById(req.userId);
    
    // Determine age group based on user's age or role
    let targetAgeGroup = ageGroup;
    if (!targetAgeGroup && user.age) {
      if (user.age <= 10) targetAgeGroup = 'primary';
      else if (user.age <= 14) targetAgeGroup = 'secondary';
      else if (user.age <= 17) targetAgeGroup = 'higher_secondary';
      else targetAgeGroup = 'college';
    }

    let query = { isActive: true };
    if (disasterType) query.disasterType = disasterType;
    if (region) query.region = { $in: [region, 'all'] };
    if (targetAgeGroup) query.ageGroup = targetAgeGroup;

    const contents = await AgeGroupContent.find(query)
      .sort({ ageGroup: 1, disasterType: 1 })
      .select('-content -interactiveElements -assessment -resources -accessibility');

    res.json({
      contents,
      total: contents.length,
      userAgeGroup: targetAgeGroup
    });
  } catch (error) {
    console.error('Get age group content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/age-group-content/:id
// @desc    Get specific age-appropriate content
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const content = await AgeGroupContent.findById(req.params.id);
    
    if (!content || !content.isActive) {
      return res.status(404).json({ message: 'Content not found' });
    }

    res.json({ content });
  } catch (error) {
    console.error('Get age group content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/age-group-content/generate
// @desc    Generate age-appropriate content for all age groups
// @access  Private (Admin only)
router.post('/generate', auth, [
  body('disasterType').isIn(['earthquake', 'flood', 'fire', 'cyclone', 'tsunami', 'landslide', 'drought', 'heatwave', 'coldwave']).withMessage('Invalid disaster type'),
  body('region').isIn(['north', 'south', 'east', 'west', 'northeast', 'central', 'all']).withMessage('Invalid region')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { disasterType, region } = req.body;
    const user = await User.findById(req.userId);
    
    // Check if user is admin
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if content already exists
    const existingContent = await AgeGroupContent.find({
      disasterType,
      region,
      isActive: true
    });

    if (existingContent.length > 0) {
      return res.status(400).json({ 
        message: 'Content already exists for this disaster type and region',
        existingContent: existingContent.map(c => ({
          id: c._id,
          ageGroup: c.ageGroup,
          disasterType: c.disasterType,
          region: c.region
        }))
      });
    }

    // Generate content for all age groups
    const generatedContents = await AgeGroupContentService.createContentForAllAgeGroups(disasterType, region);

    res.status(201).json({
      message: 'Age-appropriate content generated successfully',
      contents: generatedContents.map(c => ({
        id: c._id,
        ageGroup: c.ageGroup,
        disasterType: c.disasterType,
        region: c.region,
        summary: c.summary
      }))
    });
  } catch (error) {
    console.error('Generate age group content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/age-group-content/age-group/:ageGroup
// @desc    Get content for specific age group
// @access  Private
router.get('/age-group/:ageGroup', auth, async (req, res) => {
  try {
    const { ageGroup } = req.params;
    const { disasterType, region } = req.query;

    if (!['primary', 'secondary', 'higher_secondary', 'college', 'adult'].includes(ageGroup)) {
      return res.status(400).json({ message: 'Invalid age group' });
    }

    let query = { ageGroup, isActive: true };
    if (disasterType) query.disasterType = disasterType;
    if (region) query.region = { $in: [region, 'all'] };

    const contents = await AgeGroupContent.find(query)
      .sort({ disasterType: 1 })
      .select('-content -interactiveElements -assessment -resources -accessibility');

    res.json({
      contents,
      total: contents.length,
      ageGroup
    });
  } catch (error) {
    console.error('Get age group content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/age-group-content/disaster-type/:disasterType
// @desc    Get content for specific disaster type across all age groups
// @access  Private
router.get('/disaster-type/:disasterType', auth, async (req, res) => {
  try {
    const { disasterType } = req.params;
    const { region } = req.query;

    if (!['earthquake', 'flood', 'fire', 'cyclone', 'tsunami', 'landslide', 'drought', 'heatwave', 'coldwave'].includes(disasterType)) {
      return res.status(400).json({ message: 'Invalid disaster type' });
    }

    let query = { disasterType, isActive: true };
    if (region) query.region = { $in: [region, 'all'] };

    const contents = await AgeGroupContent.find(query)
      .sort({ ageGroup: 1 })
      .select('-content -interactiveElements -assessment -resources -accessibility');

    // Group by age group
    const groupedContents = contents.reduce((acc, content) => {
      if (!acc[content.ageGroup]) {
        acc[content.ageGroup] = [];
      }
      acc[content.ageGroup].push(content);
      return acc;
    }, {});

    res.json({
      contents: groupedContents,
      total: contents.length,
      disasterType
    });
  } catch (error) {
    console.error('Get disaster type content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/age-group-content/:id
// @desc    Update age-appropriate content
// @access  Private (Admin only)
router.put('/:id', auth, [
  body('content.visualStyle.colorScheme').optional().isIn(['bright', 'professional', 'minimal']),
  body('content.language.vocabulary').optional().isIn(['simple', 'intermediate', 'advanced']),
  body('content.pedagogy.method').optional().isIn(['storytelling', 'interactive', 'academic', 'practical'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.userId);
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const content = await AgeGroupContent.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }

    // Update content
    Object.assign(content, req.body);
    content.lastUpdated = new Date();
    await content.save();

    res.json({
      message: 'Content updated successfully',
      content: {
        id: content._id,
        ageGroup: content.ageGroup,
        disasterType: content.disasterType,
        region: content.region,
        summary: content.summary
      }
    });
  } catch (error) {
    console.error('Update age group content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/age-group-content/:id
// @desc    Deactivate age-appropriate content
// @access  Private (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const content = await AgeGroupContent.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }

    content.isActive = false;
    await content.save();

    res.json({ message: 'Content deactivated successfully' });
  } catch (error) {
    console.error('Deactivate age group content error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/age-group-content/stats/overview
// @desc    Get overview statistics of age group content
// @access  Private (Admin only)
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const stats = await AgeGroupContent.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: {
            ageGroup: '$ageGroup',
            disasterType: '$disasterType'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.ageGroup',
          disasterTypes: {
            $push: {
              disasterType: '$_id.disasterType',
              count: '$count'
            }
          },
          totalContent: { $sum: '$count' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const totalContent = await AgeGroupContent.countDocuments({ isActive: true });
    const ageGroupCounts = await AgeGroupContent.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$ageGroup', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      overview: {
        totalContent,
        ageGroupCounts,
        detailedStats: stats
      }
    });
  } catch (error) {
    console.error('Get age group content stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
