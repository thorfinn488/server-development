const mongoose = require('mongoose');

const ageGroupContentSchema = new mongoose.Schema({
  ageGroup: {
    type: String,
    enum: ['primary', 'secondary', 'higher_secondary', 'college', 'adult'],
    required: true
  },
  disasterType: {
    type: String,
    enum: ['earthquake', 'flood', 'fire', 'cyclone', 'tsunami', 'landslide', 'drought', 'heatwave', 'coldwave'],
    required: true
  },
  region: {
    type: String,
    enum: ['north', 'south', 'east', 'west', 'northeast', 'central', 'all'],
    required: true
  },
  content: {
    // Visual and interactive elements
    visualStyle: {
      colorScheme: String, // 'bright', 'professional', 'minimal'
      iconStyle: String,   // 'cartoon', 'realistic', 'abstract'
      animationLevel: String, // 'high', 'medium', 'low'
      fontSize: String,    // 'large', 'medium', 'small'
      layout: String       // 'simple', 'detailed', 'complex'
    },
    
    // Content complexity
    language: {
      vocabulary: String,  // 'simple', 'intermediate', 'advanced'
      sentenceLength: String, // 'short', 'medium', 'long'
      technicalTerms: Boolean,
      explanations: String // 'detailed', 'brief', 'minimal'
    },
    
    // Learning approach
    pedagogy: {
      method: String,      // 'storytelling', 'interactive', 'academic', 'practical'
      examples: [String],  // Age-appropriate examples
      analogies: [String], // Simple analogies for complex concepts
      activities: [String] // Hands-on activities
    },
    
    // Content sections
    introduction: {
      title: String,
      description: String,
      hook: String,        // Engaging opening
      objectives: [String]
    },
    
    causes: [{
      title: String,
      description: String,
      visual: String,      // Image/animation reference
      example: String,
      analogy: String
    }],
    
    warningSigns: [{
      sign: String,
      description: String,
      visual: String,
      action: String,      // What to do when you see this sign
      urgency: String      // 'immediate', 'soon', 'watch'
    }],
    
    prevention: [{
      action: String,
      description: String,
      visual: String,
      difficulty: String,  // 'easy', 'medium', 'hard'
      timeRequired: String // 'quick', 'moderate', 'extensive'
    }],
    
    response: [{
      situation: String,
      action: String,
      description: String,
      visual: String,
      priority: String,    // 'first', 'second', 'third'
      safety: String       // 'safe', 'caution', 'dangerous'
    }],
    
    recovery: [{
      phase: String,
      action: String,
      description: String,
      timeline: String,
      resources: [String]
    }],
    
    doAndDonts: {
      do: [{
        action: String,
        description: String,
        visual: String,
        reason: String
      }],
      dont: [{
        action: String,
        description: String,
        visual: String,
        consequence: String
      }]
    }
  },
  
  // Interactive elements
  interactiveElements: {
    games: [{
      type: String,        // 'matching', 'memory', 'puzzle', 'simulation'
      title: String,
      description: String,
      difficulty: String,
      points: Number,
      instructions: String
    }],
    
    quizzes: [{
      question: String,
      options: [String],
      correctAnswer: Number,
      explanation: String,
      visual: String,
      difficulty: String
    }],
    
    simulations: [{
      scenario: String,
      description: String,
      choices: [{
        option: String,
        consequence: String,
        points: Number,
        isCorrect: Boolean
      }],
      learningOutcome: String
    }],
    
    activities: [{
      type: String,        // 'drawing', 'building', 'roleplay', 'experiment'
      title: String,
      description: String,
      materials: [String],
      instructions: String,
      duration: String,
      learningGoal: String
    }]
  },
  
  // Assessment criteria
  assessment: {
    quizQuestions: Number,
    passingScore: Number,
    timeLimit: Number,     // in minutes
    retryAttempts: Number,
    practicalTasks: [String],
    groupActivities: [String]
  },
  
  // Resources and materials
  resources: {
    videos: [{
      title: String,
      url: String,
      duration: String,
      ageAppropriate: Boolean,
      description: String
    }],
    
    images: [{
      title: String,
      url: String,
      description: String,
      altText: String
    }],
    
    documents: [{
      title: String,
      url: String,
      type: String,        // 'pdf', 'doc', 'presentation'
      description: String
    }],
    
    externalLinks: [{
      title: String,
      url: String,
      description: String,
      source: String
    }]
  },
  
  // Accessibility features
  accessibility: {
    audioNarration: Boolean,
    signLanguage: Boolean,
    largeText: Boolean,
    highContrast: Boolean,
    screenReader: Boolean,
    keyboardNavigation: Boolean
  },
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  version: {
    type: String,
    default: '1.0'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
ageGroupContentSchema.index({ ageGroup: 1, disasterType: 1, region: 1 });
ageGroupContentSchema.index({ isActive: 1 });

// Virtual for content summary
ageGroupContentSchema.virtual('summary').get(function() {
  return {
    ageGroup: this.ageGroup,
    disasterType: this.disasterType,
    region: this.region,
    hasGames: this.interactiveElements.games.length > 0,
    hasQuizzes: this.interactiveElements.quizzes.length > 0,
    hasSimulations: this.interactiveElements.simulations.length > 0,
    hasActivities: this.interactiveElements.activities.length > 0,
    totalResources: this.resources.videos.length + this.resources.images.length + this.resources.documents.length
  };
});

module.exports = mongoose.model('AgeGroupContent', ageGroupContentSchema);
