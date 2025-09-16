const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['school', 'college', 'university'],
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: {
      type: String,
      default: 'India'
    }
  },
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  principal: {
    name: String,
    email: String,
    phone: String
  },
  disasterCoordinator: {
    name: String,
    email: String,
    phone: String
  },
  capacity: {
    students: Number,
    staff: Number,
    classrooms: Number
  },
  facilities: {
    emergencyExits: Number,
    fireExtinguishers: Number,
    firstAidKits: Number,
    emergencyAssemblyPoint: String,
    hasEmergencyPlan: Boolean,
    lastDrillDate: Date,
    nextDrillDate: Date
  },
  preparednessScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  complianceStatus: {
    ndmaGuidelines: {
      type: String,
      enum: ['compliant', 'partially_compliant', 'non_compliant'],
      default: 'non_compliant'
    },
    lastAssessment: Date,
    nextAssessment: Date
  },
  emergencyContacts: [{
    name: String,
    designation: String,
    phone: String,
    email: String,
    isPrimary: Boolean
  }],
  localDisasterResponseTeam: {
    contactPerson: String,
    phone: String,
    email: String,
    department: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  settings: {
    alertRadius: {
      type: Number,
      default: 10 // km
    },
    autoAlertEnabled: {
      type: Boolean,
      default: true
    },
    drillFrequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'semi_annually', 'annually'],
      default: 'quarterly'
    }
  }
}, {
  timestamps: true
});

// Calculate preparedness score
institutionSchema.methods.calculatePreparednessScore = function() {
  let score = 0;
  const facilities = this.facilities;
  
  // Emergency plan (30 points)
  if (facilities.hasEmergencyPlan) score += 30;
  
  // Emergency exits (20 points)
  const exitScore = Math.min(20, (facilities.emergencyExits / this.capacity.classrooms) * 20);
  score += exitScore;
  
  // Fire extinguishers (20 points)
  const extinguisherScore = Math.min(20, (facilities.fireExtinguishers / this.capacity.classrooms) * 20);
  score += extinguisherScore;
  
  // First aid kits (15 points)
  const firstAidScore = Math.min(15, (facilities.firstAidKits / this.capacity.classrooms) * 15);
  score += firstAidScore;
  
  // Recent drill (15 points)
  if (facilities.lastDrillDate) {
    const daysSinceDrill = (Date.now() - facilities.lastDrillDate) / (1000 * 60 * 60 * 24);
    if (daysSinceDrill <= 90) score += 15;
    else if (daysSinceDrill <= 180) score += 10;
    else if (daysSinceDrill <= 365) score += 5;
  }
  
  this.preparednessScore = Math.round(score);
  return this.preparednessScore;
};

module.exports = mongoose.model('Institution', institutionSchema);
