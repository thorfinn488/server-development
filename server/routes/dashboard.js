const express = require('express');
const User = require('../models/User');
const Institution = require('../models/Institution');
const UserProgress = require('../models/UserProgress');
const EmergencyAlert = require('../models/EmergencyAlert');
const UserBadge = require('../models/UserBadge');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/dashboard/institution
// @desc    Get institution dashboard data
// @access  Private (Admin/Teacher only)
router.get('/institution', auth, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const institution = await Institution.findById(user.institution);

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    // Calculate preparedness score
    const preparednessScore = institution.calculatePreparednessScore();
    await institution.save();

    // Get user statistics
    const userStats = await User.aggregate([
      { $match: { institution: user.institution, isActive: true } },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get learning progress statistics
    const learningStats = await UserProgress.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $match: {
          'userInfo.institution': user.institution
        }
      },
      {
        $group: {
          _id: null,
          totalModules: { $sum: 1 },
          completedModules: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          averageScore: { $avg: '$score' },
          totalTimeSpent: { $sum: '$timeSpent' }
        }
      }
    ]);

    // Get recent emergency alerts
    const recentAlerts = await EmergencyAlert.find({
      institution: user.institution
    })
    .populate('createdBy', 'firstName lastName role')
    .sort({ createdAt: -1 })
    .limit(5);

    // Get drill participation
    const drillStats = await EmergencyAlert.aggregate([
      {
        $match: {
          institution: user.institution,
          type: 'drill',
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
        }
      },
      {
        $group: {
          _id: null,
          totalDrills: { $sum: 1 },
          averageParticipation: { $avg: { $size: '$acknowledgments' } }
        }
      }
    ]);

    // Get compliance status
    const complianceStatus = {
      ndmaGuidelines: institution.complianceStatus.ndmaGuidelines,
      lastAssessment: institution.complianceStatus.lastAssessment,
      nextAssessment: institution.complianceStatus.nextAssessment,
      facilities: {
        emergencyExits: institution.facilities.emergencyExits,
        fireExtinguishers: institution.facilities.fireExtinguishers,
        firstAidKits: institution.facilities.firstAidKits,
        hasEmergencyPlan: institution.facilities.hasEmergencyPlan
      }
    };

    res.json({
      institution: {
        name: institution.name,
        type: institution.type,
        preparednessScore,
        capacity: institution.capacity,
        facilities: institution.facilities
      },
      users: userStats,
      learning: learningStats[0] || {
        totalModules: 0,
        completedModules: 0,
        averageScore: 0,
        totalTimeSpent: 0
      },
      recentAlerts,
      drills: drillStats[0] || {
        totalDrills: 0,
        averageParticipation: 0
      },
      compliance: complianceStatus
    });
  } catch (error) {
    console.error('Institution dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/student
// @desc    Get student dashboard data
// @access  Private
router.get('/student', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get learning progress
    const progress = await UserProgress.find({ user: req.userId })
      .populate('module', 'title disasterType targetAgeGroup difficultyLevel')
      .sort({ lastAccessedAt: -1 });

    // Get badges
    const badges = await UserBadge.find({ user: req.userId })
      .populate('badge')
      .sort({ awardedAt: -1 });

    // Get recent achievements
    const recentAchievements = badges.slice(0, 5);

    // Calculate statistics
    const stats = {
      totalModules: progress.length,
      completedModules: progress.filter(p => p.status === 'completed').length,
      inProgressModules: progress.filter(p => p.status === 'in_progress').length,
      totalScore: progress.reduce((sum, p) => sum + p.score, 0),
      totalTimeSpent: progress.reduce((sum, p) => sum + p.timeSpent, 0),
      totalBadges: badges.length,
      averageScore: progress.length > 0 ? 
        Math.round(progress.reduce((sum, p) => sum + p.score, 0) / progress.length) : 0
    };

    // Get recommended modules based on age and region
    const recommendedModules = await getRecommendedModules(user);

    res.json({
      user: {
        name: user.fullName,
        grade: user.grade,
        institution: user.institution
      },
      progress,
      badges: recentAchievements,
      stats,
      recommendedModules
    });
  } catch (error) {
    console.error('Student dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/parent
// @desc    Get parent dashboard data
// @access  Private
router.get('/parent', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (user.role !== 'parent') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get children (students with this parent's email)
    const children = await User.find({
      parentEmail: user.email,
      role: 'student',
      isActive: true
    }).populate('institution', 'name type');

    // Get children's progress
    const childrenProgress = await Promise.all(
      children.map(async (child) => {
        const progress = await UserProgress.find({ user: child._id })
          .populate('module', 'title disasterType')
          .sort({ lastAccessedAt: -1 });

        const badges = await UserBadge.find({ user: child._id })
          .populate('badge')
          .sort({ awardedAt: -1 });

        return {
          child: {
            id: child._id,
            name: child.fullName,
            grade: child.grade,
            institution: child.institution
          },
          progress: progress.slice(0, 5), // Recent progress
          badges: badges.slice(0, 3), // Recent badges
          stats: {
            completedModules: progress.filter(p => p.status === 'completed').length,
            totalBadges: badges.length,
            totalScore: progress.reduce((sum, p) => sum + p.score, 0)
          }
        };
      })
    );

    // Get emergency alerts for children's institutions
    const institutionIds = children.map(child => child.institution._id);
    const recentAlerts = await EmergencyAlert.find({
      institution: { $in: institutionIds },
      type: { $in: ['emergency', 'sos', 'disaster'] }
    })
    .populate('institution', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

    res.json({
      parent: {
        name: user.fullName,
        email: user.email
      },
      children: childrenProgress,
      recentAlerts
    });
  } catch (error) {
    console.error('Parent dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/analytics
// @desc    Get detailed analytics for institution
// @access  Private (Admin only)
router.get('/analytics', auth, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const { timeframe = '30' } = req.query; // days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeframe));

    // Learning analytics
    const learningAnalytics = await UserProgress.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $match: {
          'userInfo.institution': user.institution,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' }
          },
          completedModules: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          averageScore: { $avg: '$score' },
          totalTimeSpent: { $sum: '$timeSpent' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Disaster type completion
    const disasterTypeCompletion = await UserProgress.aggregate([
      {
        $lookup: {
          from: 'learningmodules',
          localField: 'module',
          foreignField: '_id',
          as: 'moduleInfo'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $match: {
          'userInfo.institution': user.institution,
          status: 'completed',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $arrayElemAt: ['$moduleInfo.disasterType', 0] },
          completedCount: { $sum: 1 },
          averageScore: { $avg: '$score' }
        }
      },
      { $sort: { completedCount: -1 } }
    ]);

    // Emergency response analytics
    const emergencyAnalytics = await EmergencyAlert.aggregate([
      {
        $match: {
          institution: user.institution,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            type: '$type',
            severity: '$severity'
          },
          count: { $sum: 1 },
          averageResponseTime: { $avg: { $size: '$acknowledgments' } }
        }
      }
    ]);

    // User engagement by role
    const engagementByRole = await UserProgress.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $match: {
          'userInfo.institution': user.institution,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $arrayElemAt: ['$userInfo.role', 0] },
          totalModules: { $sum: 1 },
          completedModules: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          averageTimeSpent: { $avg: '$timeSpent' }
        }
      }
    ]);

    res.json({
      timeframe: `${timeframe} days`,
      learning: {
        monthly: learningAnalytics,
        byDisasterType: disasterTypeCompletion
      },
      emergency: emergencyAnalytics,
      engagement: engagementByRole
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to get recommended modules
async function getRecommendedModules(user) {
  const LearningModule = require('../models/LearningModule');
  
  // Determine age group based on age
  let ageGroup = 'primary';
  if (user.age >= 18) ageGroup = 'college';
  else if (user.age >= 15) ageGroup = 'higher_secondary';
  else if (user.age >= 11) ageGroup = 'secondary';

  // Get region-specific modules
  const institution = await Institution.findById(user.institution);
  let region = 'all';
  if (institution) {
    // Simple region mapping based on state
    const state = institution.address?.state?.toLowerCase();
    if (state?.includes('kerala') || state?.includes('tamil') || state?.includes('karnataka')) {
      region = 'south';
    } else if (state?.includes('maharashtra') || state?.includes('gujarat')) {
      region = 'west';
    } else if (state?.includes('bengal') || state?.includes('odisha') || state?.includes('assam')) {
      region = 'east';
    } else if (state?.includes('punjab') || state?.includes('haryana') || state?.includes('delhi')) {
      region = 'north';
    }
  }

  const modules = await LearningModule.find({
    targetAgeGroup: ageGroup,
    region: { $in: [region, 'all'] },
    isActive: true
  })
  .sort({ averageScore: -1, completionRate: -1 })
  .limit(5)
  .select('title description disasterType difficultyLevel estimatedDuration');

  return modules;
}

module.exports = router;
