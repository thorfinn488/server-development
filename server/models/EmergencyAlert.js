const mongoose = require('mongoose');

const emergencyAlertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['weather', 'disaster', 'drill', 'emergency', 'sos', 'system'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  disasterType: {
    type: String,
    enum: ['earthquake', 'flood', 'fire', 'cyclone', 'tsunami', 'landslide', 'drought', 'heatwave', 'coldwave', 'other'],
    required: function() {
      return this.type === 'disaster' || this.type === 'weather';
    }
  },
  source: {
    type: String,
    enum: ['imd', 'ndma', 'local_authority', 'institution', 'user', 'system'],
    required: true
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: true
  },
  affectedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  location: {
    address: String,
    city: String,
    state: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    radius: Number // in km
  },
  instructions: [String],
  actions: [{
    title: String,
    description: String,
    priority: {
      type: String,
      enum: ['immediate', 'urgent', 'normal']
    }
  }],
  media: {
    images: [String],
    videos: [String],
    documents: [String]
  },
  status: {
    type: String,
    enum: ['active', 'acknowledged', 'resolved', 'cancelled'],
    default: 'active'
  },
  acknowledgments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    acknowledgedAt: {
      type: Date,
      default: Date.now
    },
    response: String
  }],
  responses: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    response: String,
    location: {
      latitude: Number,
      longitude: Number
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  parentNotifications: [{
    parentEmail: String,
    sentAt: Date,
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed']
    }
  }],
  expiresAt: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Get acknowledgment rate
emergencyAlertSchema.methods.getAcknowledgmentRate = function() {
  if (this.affectedUsers.length === 0) return 0;
  return Math.round((this.acknowledgments.length / this.affectedUsers.length) * 100);
};

// Check if alert is expired
emergencyAlertSchema.methods.isExpired = function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
};

// Update status based on acknowledgments
emergencyAlertSchema.methods.updateStatus = function() {
  if (this.isExpired()) {
    this.status = 'cancelled';
  } else if (this.acknowledgments.length === this.affectedUsers.length) {
    this.status = 'acknowledged';
  } else if (this.acknowledgments.length > 0) {
    this.status = 'active';
  }
  
  return this.status;
};

module.exports = mongoose.model('EmergencyAlert', emergencyAlertSchema);
