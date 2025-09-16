const mongoose = require('mongoose');

const learningModuleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  disasterType: {
    type: String,
    enum: ['earthquake', 'flood', 'fire', 'cyclone', 'tsunami', 'landslide', 'drought', 'heatwave', 'coldwave'],
    required: true
  },
  targetAgeGroup: {
    type: String,
    enum: ['primary', 'secondary', 'higher_secondary', 'college', 'adult'],
    required: true
  },
  difficultyLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  region: {
    type: String,
    required: true,
    enum: ['north', 'south', 'east', 'west', 'northeast', 'central', 'all']
  },
  content: {
    introduction: String,
    causes: [String],
    warningSigns: [String],
    prevention: [String],
    response: [String],
    recovery: [String],
    doAndDonts: {
      do: [String],
      dont: [String]
    }
  },
  media: {
    images: [String],
    videos: [String],
    animations: [String],
    interactiveElements: [{
      type: {
        type: String,
        enum: ['quiz', 'simulation', 'game', 'scenario']
      },
      title: String,
      content: mongoose.Schema.Types.Mixed,
      points: Number
    }]
  },
  quiz: {
    questions: [{
      question: String,
      options: [String],
      correctAnswer: Number,
      explanation: String,
      points: Number
    }],
    passingScore: Number,
    timeLimit: Number // in minutes
  },
  simulation: {
    scenarios: [{
      title: String,
      description: String,
      situation: String,
      choices: [{
        text: String,
        consequence: String,
        points: Number,
        isCorrect: Boolean
      }],
      correctPath: [String]
    }]
  },
  points: {
    completion: Number,
    quiz: Number,
    simulation: Number,
    bonus: Number
  },
  estimatedDuration: Number, // in minutes
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningModule'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  completionRate: {
    type: Number,
    default: 0
  },
  averageScore: {
    type: Number,
    default: 0
  },
  tags: [String],
  language: {
    type: String,
    default: 'en'
  }
}, {
  timestamps: true
});

// Calculate average score
learningModuleSchema.methods.updateAverageScore = async function() {
  const UserProgress = mongoose.model('UserProgress');
  const progresses = await UserProgress.find({ module: this._id, completed: true });
  
  if (progresses.length > 0) {
    const totalScore = progresses.reduce((sum, progress) => sum + progress.score, 0);
    this.averageScore = Math.round(totalScore / progresses.length);
  }
  
  await this.save();
  return this.averageScore;
};

module.exports = mongoose.model('LearningModule', learningModuleSchema);
