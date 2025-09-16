const mongoose = require('mongoose');

const userBadgeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  badge: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Badge',
    required: true
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: true
  },
  awardedAt: {
    type: Date,
    default: Date.now
  },
  awardedBy: {
    type: String,
    enum: ['system', 'admin', 'teacher'],
    default: 'system'
  },
  isDisplayed: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Ensure unique user-badge combination
userBadgeSchema.index({ user: 1, badge: 1 }, { unique: true });

module.exports = mongoose.model('UserBadge', userBadgeSchema);
