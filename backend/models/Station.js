const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    index: true,
    minlength: 2,
    maxlength: 5
  },
  name: {
    type: String,
    required: true,
    index: true,
    trim: true
  },
  alternateNames: [String],
  location: {
    state: String,
    district: String,
    city: String,
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    }
  },
  zone: {
    type: String,
    required: true,
    enum: ['CR', 'ER', 'ECR', 'ECoR', 'NR', 'NCR', 'NER', 'NFR', 'NWR', 'SR', 'SCR', 'SER', 'SECR', 'SWR', 'WR', 'WCR', 'MCR']
  },
  division: String,
  stationType: {
    type: String,
    enum: ['terminal', 'junction', 'station', 'halt'],
    default: 'station'
  },
  facilities: {
    platforms: { type: Number, default: 1 },
    waitingRoom: { type: Boolean, default: false },
    restRoom: { type: Boolean, default: false },
    foodCourt: { type: Boolean, default: false },
    atm: { type: Boolean, default: false },
    wifi: { type: Boolean, default: false },
    wheelchairAccess: { type: Boolean, default: false },
    bookingCounter: { type: Boolean, default: false },
    enquiry: { type: Boolean, default: false },
    parking: { type: Boolean, default: false }
  },
  connectivity: {
    buses: [String],
    metro: String,
    taxi: { type: Boolean, default: false },
    autoRickshaw: { type: Boolean, default: false }
  },
  trainsCount: { type: Number, default: 0 },
  popularityScore: { type: Number, default: 0 },
  averageDelay: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  lastUpdated: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Indexes for performance and geospatial queries
stationSchema.index({ code: 1 });
stationSchema.index({ name: 'text', alternateNames: 'text' });
stationSchema.index({ 'location.coordinates': '2dsphere' });
stationSchema.index({ zone: 1, division: 1 });
stationSchema.index({ popularityScore: -1 });

// Virtual for full location string
stationSchema.virtual('fullLocation').get(function() {
  const parts = [];
  if (this.location.city) parts.push(this.location.city);
  if (this.location.district) parts.push(this.location.district);
  if (this.location.state) parts.push(this.location.state);
  return parts.join(', ');
});

// Method to find nearby stations
stationSchema.statics.findNearby = function(longitude, latitude, maxDistance = 10000) {
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance
      }
    },
    isActive: true
  });
};

// Method to search stations by name or code
stationSchema.statics.search = function(query, limit = 20) {
  const searchRegex = new RegExp(query, 'i');
  return this.find({
    $or: [
      { code: searchRegex },
      { name: searchRegex },
      { alternateNames: { $in: [searchRegex] } }
    ],
    isActive: true
  })
  .sort({ popularityScore: -1 })
  .limit(limit);
};

// Method to get stations by zone
stationSchema.statics.getByZone = function(zone) {
  return this.find({ zone: zone, isActive: true })
    .sort({ popularityScore: -1 });
};

// Method to get popular stations
stationSchema.statics.getPopular = function(limit = 50) {
  return this.find({ isActive: true })
    .sort({ popularityScore: -1 })
    .limit(limit);
};

// Method to increment popularity
stationSchema.methods.incrementPopularity = function() {
  this.popularityScore += 1;
  this.lastUpdated = new Date();
  return this.save();
};

// Method to update train count
stationSchema.methods.updateTrainCount = function(count) {
  this.trainsCount = count;
  this.lastUpdated = new Date();
  return this.save();
};

// Transform output
stationSchema.methods.toJSON = function() {
  const station = this.toObject({ virtuals: true });
  return station;
};

module.exports = mongoose.model('Station', stationSchema);
