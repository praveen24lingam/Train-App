const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profile: {
    firstName: String,
    lastName: String,
    phone: String,
    avatar: String
  },
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    },
    defaultStations: {
      departure: String,
      arrival: String
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light'
    },
    language: {
      type: String,
      default: 'en'
    }
  },
  favoriteTrains: [{
    trainNumber: String,
    trainName: String,
    route: String,
    addedAt: { type: Date, default: Date.now }
  }],
  travelHistory: [{
    trainNumber: String,
    trainName: String,
    from: String,
    to: String,
    date: Date,
    status: String
  }],
  notifications: [{
    type: {
      type: String,
      enum: ['delay', 'cancellation', 'platform_change', 'arrival', 'departure']
    },
    trainNumber: String,
    message: String,
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLogin: Date,
  loginAttempts: { type: Number, default: 0 },
  lockUntil: Date
}, {
  timestamps: true
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'favoriteTrains.trainNumber': 1 });

// Virtual for account lock
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to handle login attempts
userSchema.methods.incLoginAttempts = function() {
  const maxAttempts = 5;
  const lockTime = 2 * 60 * 60 * 1000; // 2 hours
  
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // If we have hit max attempts and it's not locked, lock the account
  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }
  
  return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 }
  });
};

// Method to add favorite train
userSchema.methods.addFavoriteTrain = function(trainData) {
  const exists = this.favoriteTrains.find(train => 
    train.trainNumber === trainData.trainNumber
  );
  
  if (!exists) {
    this.favoriteTrains.push(trainData);
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove favorite train
userSchema.methods.removeFavoriteTrain = function(trainNumber) {
  this.favoriteTrains = this.favoriteTrains.filter(train => 
    train.trainNumber !== trainNumber
  );
  return this.save();
};

// Method to add travel history
userSchema.methods.addTravelHistory = function(travelData) {
  this.travelHistory.unshift(travelData);
  // Keep only last 50 entries
  if (this.travelHistory.length > 50) {
    this.travelHistory = this.travelHistory.slice(0, 50);
  }
  return this.save();
};

// Method to add notification
userSchema.methods.addNotification = function(notificationData) {
  this.notifications.unshift(notificationData);
  // Keep only last 100 notifications
  if (this.notifications.length > 100) {
    this.notifications = this.notifications.slice(0, 100);
  }
  return this.save();
};

// Method to mark notification as read
userSchema.methods.markNotificationRead = function(notificationId) {
  const notification = this.notifications.id(notificationId);
  if (notification) {
    notification.read = true;
    return this.save();
  }
  return Promise.resolve(this);
};

// Transform output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.emailVerificationToken;
  delete user.passwordResetToken;
  delete user.passwordResetExpires;
  delete user.loginAttempts;
  delete user.lockUntil;
  return user;
};

module.exports = mongoose.model('User', userSchema);
