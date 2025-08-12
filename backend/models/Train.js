const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  arrival: String,
  departure: String,
  platform: String,
  distance: { type: Number, default: 0 },
  delay: { type: Number, default: 0 },
  order: { type: Number, required: true },
  state: String,
  stationType: {
    type: String,
    enum: ['terminal', 'junction', 'station'],
    default: 'station'
  }
});

const trainSchema = new mongoose.Schema({
  number: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['express', 'passenger', 'rajdhani', 'shatabdi', 'duronto', 'garib_rath', 'jan_shatabdi', 'superfast'],
    required: true
  },
  zone: {
    type: String,
    required: true
  },
  source: {
    code: String,
    name: String
  },
  destination: {
    code: String,
    name: String
  },
  route: [stationSchema],
  schedule: {
    runsOn: {
      monday: { type: Boolean, default: true },
      tuesday: { type: Boolean, default: true },
      wednesday: { type: Boolean, default: true },
      thursday: { type: Boolean, default: true },
      friday: { type: Boolean, default: true },
      saturday: { type: Boolean, default: true },
      sunday: { type: Boolean, default: true }
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'bi-weekly'],
      default: 'daily'
    }
  },
  trainInfo: {
    coaches: { type: Number, default: 0 },
    maxSpeed: { type: Number, default: 0 },
    avgSpeed: { type: Number, default: 0 },
    distance: { type: Number, default: 0 },
    duration: { type: String }, // HH:MM format
    classes: [String] // SL, 3A, 2A, 1A, CC, EC, etc.
  },
  currentStatus: {
    status: {
      type: String,
      enum: ['on_time', 'delayed', 'cancelled', 'diverted', 'terminated'],
      default: 'on_time'
    },
    lastUpdated: { type: Date, default: Date.now },
    currentStation: {
      code: String,
      name: String,
      arrival: String,
      departure: String,
      platform: String
    },
    nextStation: {
      code: String,
      name: String,
      eta: String,
      platform: String
    },
    delay: { type: Number, default: 0 },
    currentSpeed: { type: Number, default: 0 },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0]
      }
    },
    direction: String,
    remarks: String
  },
  alerts: [{
    type: {
      type: String,
      enum: ['delay', 'cancellation', 'diversion', 'platform_change', 'schedule_change']
    },
    message: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    affectedStations: [String],
    validFrom: Date,
    validTill: Date,
    createdAt: { type: Date, default: Date.now }
  }],
  analytics: {
    popularityScore: { type: Number, default: 0 },
    punctualityScore: { type: Number, default: 100 },
    averageDelay: { type: Number, default: 0 },
    searchCount: { type: Number, default: 0 },
    trackingCount: { type: Number, default: 0 },
    lastSearched: Date
  },
  metadata: {
    dataSource: {
      type: String,
      default: 'IRCTC'
    },
    lastSynced: { type: Date, default: Date.now },
    version: { type: Number, default: 1 }
  }
}, {
  timestamps: true
});

// Indexes for performance
trainSchema.index({ number: 1 });
trainSchema.index({ name: 'text' });
trainSchema.index({ 'source.code': 1, 'destination.code': 1 });
trainSchema.index({ 'route.code': 1 });
trainSchema.index({ 'currentStatus.lastUpdated': 1 });
trainSchema.index({ 'analytics.popularityScore': -1 });
trainSchema.index({ 'currentStatus.location': '2dsphere' });

// Virtual for formatted route
trainSchema.virtual('routeString').get(function() {
  if (!this.route || this.route.length === 0) return '';
  return this.route.map(station => station.code).join(' -> ');
});

// Method to update current status
trainSchema.methods.updateStatus = function(statusData) {
  this.currentStatus = { ...this.currentStatus.toObject(), ...statusData };
  this.currentStatus.lastUpdated = new Date();
  this.analytics.trackingCount += 1;
  return this.save();
};

// Method to update location
trainSchema.methods.updateLocation = function(longitude, latitude, speed = 0) {
  this.currentStatus.location.coordinates = [longitude, latitude];
  this.currentStatus.currentSpeed = speed;
  this.currentStatus.lastUpdated = new Date();
  return this.save();
};

// Method to add alert
trainSchema.methods.addAlert = function(alertData) {
  this.alerts.unshift(alertData);
  // Keep only last 20 alerts
  if (this.alerts.length > 20) {
    this.alerts = this.alerts.slice(0, 20);
  }
  return this.save();
};

// Method to increment search count
trainSchema.methods.incrementSearchCount = function() {
  this.analytics.searchCount += 1;
  this.analytics.lastSearched = new Date();
  this.analytics.popularityScore = Math.min(
    this.analytics.searchCount * 0.1 + this.analytics.trackingCount * 0.2,
    1000
  );
  return this.save();
};

// Method to calculate delay at station
trainSchema.methods.getDelayAtStation = function(stationCode) {
  const station = this.route.find(s => s.code === stationCode);
  return station ? station.delay : 0;
};

// Method to get next stations
trainSchema.methods.getNextStations = function(currentStationCode, count = 5) {
  const currentIndex = this.route.findIndex(s => s.code === currentStationCode);
  if (currentIndex === -1) return [];
  
  return this.route.slice(currentIndex + 1, currentIndex + 1 + count);
};

// Method to get previous stations
trainSchema.methods.getPreviousStations = function(currentStationCode, count = 5) {
  const currentIndex = this.route.findIndex(s => s.code === currentStationCode);
  if (currentIndex === -1) return [];
  
  const startIndex = Math.max(0, currentIndex - count);
  return this.route.slice(startIndex, currentIndex);
};

// Static method to find trains between stations
trainSchema.statics.findTrainsBetweenStations = function(fromCode, toCode) {
  return this.find({
    'route.code': { $all: [fromCode, toCode] }
  }).exec();
};

// Static method to find trains by station
trainSchema.statics.findTrainsByStation = function(stationCode) {
  return this.find({
    'route.code': stationCode
  }).exec();
};

// Static method to search trains
trainSchema.statics.searchTrains = function(query) {
  const searchRegex = new RegExp(query, 'i');
  return this.find({
    $or: [
      { number: searchRegex },
      { name: searchRegex },
      { 'source.name': searchRegex },
      { 'destination.name': searchRegex },
      { 'source.code': searchRegex },
      { 'destination.code': searchRegex }
    ]
  }).exec();
};

// Transform output
trainSchema.methods.toJSON = function() {
  const train = this.toObject({ virtuals: true });
  return train;
};

// Pre-save middleware to update punctuality score
trainSchema.pre('save', function(next) {
  if (this.isModified('currentStatus.delay')) {
    const delay = this.currentStatus.delay || 0;
    if (delay === 0) {
      this.analytics.punctualityScore = Math.min(this.analytics.punctualityScore + 1, 100);
    } else {
      this.analytics.punctualityScore = Math.max(this.analytics.punctualityScore - delay * 0.1, 0);
    }
    
    // Update average delay
    this.analytics.averageDelay = (this.analytics.averageDelay + delay) / 2;
  }
  next();
});

module.exports = mongoose.model('Train', trainSchema);
