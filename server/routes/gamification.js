const express = require('express');
const UserProgress = require('../models/UserProgress');
const UserBadge = require('../models/UserBadge');
const Badge = require('../models/Badge');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/gamification/leaderboard
// @desc    Get leaderboard for institution
// @access  Private
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const { timeframe = 'all', limit = 50 } = req.query;
    
    let dateFilter = {};
    if (timeframe !== 'all') {
      const now = new Date();
      switch (timeframe) {
        case 'week':
          dateFilter = { createdAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
          break;
        case 'month':
          dateFilter = { createdAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } };
          break;
        case 'year':
          dateFilter = { createdAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) } };
          break;
      }
    }

    // Get all users in the same institution
    const institutionUsers = await User.find({ 
      institution: user.institution,
      isActive: true 
    }).select('_id firstName lastName role');

    const userIds = institutionUsers.map(u => u._id);

    // Aggregate points and badges
    const leaderboard = await UserProgress.aggregate([
      { $match: { user: { $in: userIds }, ...dateFilter } },
      {
        $group: {
          _id: '$user',
          totalPoints: { $sum: '$points' },
          completedModules: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          totalTimeSpent: { $sum: '$timeSpent' },
          averageScore: { $avg: '$score' }
        }
      },
      {
        $lookup: {
          from: 'userbadges',
          localField: '_id',
          foreignField: 'user',
          as: 'badges'
        }
      },
      {
        $addFields: {
          badgeCount: { $size: '$badges' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $addFields: {
          user: { $arrayElemAt: ['$userInfo', 0] }
        }
      },
      {
        $project: {
          _id: 1,
          name: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
          role: '$user.role',
          totalPoints: 1,
          completedModules: 1,
          totalTimeSpent: 1,
          averageScore: { $round: ['$averageScore', 2] },
          badgeCount: 1
        }
      },
      { $sort: { totalPoints: -1, completedModules: -1 } },
      { $limit: parseInt(limit) }
    ]);

    // Add rank
    const leaderboardWithRank = leaderboard.map((user, index) => ({
      ...user,
      rank: index + 1
    }));

    res.json({
      leaderboard: leaderboardWithRank,
      timeframe,
      totalUsers: leaderboard.length
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/gamification/badges
// @desc    Get all available badges
// @access  Private
router.get('/badges', auth, async (req, res) => {
  try {
    const badges = await Badge.find({ isActive: true })
      .sort({ category: 1, points: 1 });

    // Get user's earned badges
    const userBadges = await UserBadge.find({ user: req.userId })
      .populate('badge')
      .sort({ awardedAt: -1 });

    const earnedBadgeIds = userBadges.map(ub => ub.badge._id.toString());

    const badgesWithStatus = badges.map(badge => ({
      ...badge.toObject(),
      isEarned: earnedBadgeIds.includes(badge._id.toString()),
      earnedAt: userBadges.find(ub => 
        ub.badge._id.toString() === badge._id.toString()
      )?.awardedAt
    }));

    res.json({
      badges: badgesWithStatus,
      earnedCount: userBadges.length,
      totalCount: badges.length
    });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/gamification/user-badges
// @desc    Get user's earned badges
// @access  Private
router.get('/user-badges', auth, async (req, res) => {
  try {
    const userBadges = await UserBadge.find({ user: req.userId })
      .populate('badge')
      .sort({ awardedAt: -1 });

    res.json({
      badges: userBadges,
      count: userBadges.length
    });
  } catch (error) {
    console.error('Get user badges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/gamification/stats
// @desc    Get user's gamification stats
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    // Get user progress stats
    const progressStats = await UserProgress.aggregate([
      { $match: { user: req.userId } },
      {
        $group: {
          _id: null,
          totalPoints: { $sum: '$points' },
          completedModules: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          totalModules: { $sum: 1 },
          totalTimeSpent: { $sum: '$timeSpent' },
          averageScore: { $avg: '$score' }
        }
      }
    ]);

    // Get badge stats
    const badgeStats = await UserBadge.aggregate([
      { $match: { user: req.userId } },
      {
        $lookup: {
          from: 'badges',
          localField: 'badge',
          foreignField: '_id',
          as: 'badgeInfo'
        }
      },
      {
        $group: {
          _id: null,
          totalBadges: { $sum: 1 },
          totalBadgePoints: { $sum: { $arrayElemAt: ['$badgeInfo.points', 0] } },
          rareBadges: {
            $sum: {
              $cond: [
                { $in: [{ $arrayElemAt: ['$badgeInfo.rarity', 0] }, ['rare', 'epic', 'legendary']] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    // Get recent achievements
    const recentBadges = await UserBadge.find({ user: req.userId })
      .populate('badge')
      .sort({ awardedAt: -1 })
      .limit(5);

    // Calculate level (every 1000 points = 1 level)
    const totalPoints = progressStats[0]?.totalPoints || 0;
    const level = Math.floor(totalPoints / 1000) + 1;
    const pointsToNextLevel = 1000 - (totalPoints % 1000);

    res.json({
      level,
      pointsToNextLevel,
      totalPoints: totalPoints || 0,
      completedModules: progressStats[0]?.completedModules || 0,
      totalModules: progressStats[0]?.totalModules || 0,
      totalTimeSpent: progressStats[0]?.totalTimeSpent || 0,
      averageScore: Math.round(progressStats[0]?.averageScore || 0),
      totalBadges: badgeStats[0]?.totalBadges || 0,
      totalBadgePoints: badgeStats[0]?.totalBadgePoints || 0,
      rareBadges: badgeStats[0]?.rareBadges || 0,
      recentBadges
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/gamification/check-badges
// @desc    Check and award badges for user
// @access  Private
router.post('/check-badges', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const userProgress = await UserProgress.find({ user: req.userId });
    const userBadges = await UserBadge.find({ user: req.userId });
    const earnedBadgeIds = userBadges.map(ub => ub.badge.toString());

    // Get all available badges
    const allBadges = await Badge.find({ isActive: true });
    const newBadges = [];

    for (const badge of allBadges) {
      // Skip if already earned
      if (earnedBadgeIds.includes(badge._id.toString())) continue;

      // Check eligibility
      const isEligible = await badge.checkEligibility(req.userId, userProgress);
      
      if (isEligible) {
        // Award badge
        const userBadge = new UserBadge({
          user: req.userId,
          badge: badge._id,
          institution: user.institution
        });

        await userBadge.save();
        newBadges.push(badge);

        // Update badge awarded count
        await Badge.findByIdAndUpdate(badge._id, {
          $inc: { awardedCount: 1 }
        });
      }
    }

    res.json({
      message: newBadges.length > 0 ? 'New badges earned!' : 'No new badges',
      newBadges,
      count: newBadges.length
    });
  } catch (error) {
    console.error('Check badges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
