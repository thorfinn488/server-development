const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true // URL or icon identifier
  },
  category: {
    type: String,
    enum: ['learning', 'participation', 'achievement', 'special', 'disaster_specific'],
    required: true
  },
  criteria: {
    type: {
      type: String,
      enum: ['module_completion', 'quiz_score', 'simulation_score', 'time_spent', 'streak', 'participation', 'custom'],
      required: true
    },
    value: Number, // threshold value for the criteria
    disasterType: String, // for disaster-specific badges
    moduleType: String, // for module-specific badges
    timeFrame: String // for time-based badges (daily, weekly, monthly)
  },
  points: {
    type: Number,
    default: 0
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  awardedCount: {
    type: Number,
    default: 0
  },
  requirements: {
    minLevel: Number,
    prerequisites: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Badge'
    }]
  }
}, {
  timestamps: true
});

// Check if user qualifies for badge
badgeSchema.methods.checkEligibility = async function(userId, userProgress) {
  const User = mongoose.model('User');
  const user = await User.findById(userId);
  
  if (!user || !this.isActive) return false;
  
  // Check prerequisites
  if (this.requirements.prerequisites.length > 0) {
    const UserBadge = mongoose.model('UserBadge');
    const userBadges = await UserBadge.find({ user: userId, badge: { $in: this.requirements.prerequisites } });
    if (userBadges.length !== this.requirements.prerequisites.length) return false;
  }
  
  // Check criteria based on type
  switch (this.criteria.type) {
    case 'module_completion':
      return userProgress.some(progress => 
        progress.status === 'completed' && 
        progress.module.toString() === this.criteria.moduleType
      );
      
    case 'quiz_score':
      return userProgress.some(progress => 
        progress.quizResults.length > 0 && 
        progress.score >= this.criteria.value
      );
      
    case 'simulation_score':
      return userProgress.some(progress => 
        progress.simulationResults.length > 0 && 
        progress.score >= this.criteria.value
      );
      
    case 'time_spent':
      const totalTime = userProgress.reduce((sum, progress) => sum + progress.timeSpent, 0);
      return totalTime >= this.criteria.value;
      
    case 'streak':
      // Implementation would depend on how streaks are tracked
      return false;
      
    case 'participation':
      return userProgress.length >= this.criteria.value;
      
    default:
      return false;
  }
};

module.exports = mongoose.model('Badge', badgeSchema);
