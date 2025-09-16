const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  module: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningModule',
    required: true
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: true
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed', 'failed'],
    default: 'not_started'
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  score: {
    type: Number,
    default: 0,
    min: 0
  },
  timeSpent: {
    type: Number,
    default: 0 // in minutes
  },
  attempts: {
    type: Number,
    default: 0
  },
  quizResults: [{
    questionId: mongoose.Schema.Types.ObjectId,
    selectedAnswer: Number,
    isCorrect: Boolean,
    timeSpent: Number // in seconds
  }],
  simulationResults: [{
    scenarioId: mongoose.Schema.Types.ObjectId,
    choices: [String],
    score: Number,
    timeSpent: Number
  }],
  completedAt: Date,
  lastAccessedAt: {
    type: Date,
    default: Date.now
  },
  badges: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Badge'
  }],
  points: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Ensure unique user-module combination
userProgressSchema.index({ user: 1, module: 1 }, { unique: true });

// Calculate progress percentage
userProgressSchema.methods.calculateProgress = function() {
  const totalSections = 4; // intro, content, quiz, simulation
  let completedSections = 0;
  
  if (this.quizResults.length > 0) completedSections++;
  if (this.simulationResults.length > 0) completedSections++;
  if (this.timeSpent > 0) completedSections++;
  if (this.status === 'completed') completedSections = totalSections;
  
  this.progress = Math.round((completedSections / totalSections) * 100);
  return this.progress;
};

// Update completion status
userProgressSchema.methods.updateStatus = function() {
  if (this.progress >= 100) {
    this.status = 'completed';
    this.completedAt = new Date();
  } else if (this.progress > 0) {
    this.status = 'in_progress';
  } else {
    this.status = 'not_started';
  }
  
  return this.status;
};

module.exports = mongoose.model('UserProgress', userProgressSchema);
