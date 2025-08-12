const mongoose = require('mongoose');
require('dotenv').config();

const Train = require('../models/Train');
const Station = require('../models/Station');

// Sample train data
const sampleTrains = [
  {
    number: "12002",
    name: "Bhopal Shatabdi Express",
    type: "shatabdi",
    zone: "NR",
    source: { code: "NDLS", name: "New Delhi" },
    destination: { code: "BPL", name: "Bhopal Junction" },
    route: [
      { code: "NDLS", name: "New Delhi", arrival: "Start", departure: "06:00", platform: "16", distance: 0, order: 1 },
      { code: "GZB", name: "Ghaziabad", arrival: "06:30", departure: "06:32", platform: "5", distance: 25, order: 2 },
      { code: "ALJN", name: "Aligarh Junction", arrival: "07:38", departure: "07:40", platform: "4", distance: 128, order: 3 },
      { code: "TDL", name: "Tundla Junction", arrival: "08:33", departure: "08:35", platform: "3", distance: 203, order: 4 },
      { code: "GWL", name: "Gwalior Junction", arrival: "10:38", departure: "10:43", platform: "2", distance: 343, order: 5 },
      { code: "JHS", name: "Jhansi Junction", arrival: "12:05", departure: "12:15", platform: "1", distance: 415, order: 6 },
      { code: "LAR", name: "Lalitpur", arrival: "12:52", departure: "12:54", platform: "2", distance: 472, order: 7 },
      { code: "BINA", name: "Bina Junction", arrival: "13:48", departure: "13:50", platform: "3", distance: 565, order: 8 },
      { code: "BPL", name: "Bhopal Junction", arrival: "14:30", departure: "End", platform: "4", distance: 707, order: 9 }
    ],
    trainInfo: {
      coaches: 16,
      maxSpeed: 110,
      avgSpeed: 85,
      distance: 707,
      duration: "08:30",
      classes: ["CC", "EC"]
    },
    currentStatus: {
      status: "on_time",
      currentStation: { code: "GWL", name: "Gwalior Junction", platform: "2" },
      nextStation: { code: "JHS", name: "Jhansi Junction", eta: "1h 22m", platform: "1" },
      delay: 0,
      currentSpeed: 110,
      location: { type: "Point", coordinates: [78.1828, 26.2183] }
    }
  },
  {
    number: "12424",
    name: "Dibrugarh Rajdhani Express",
    type: "rajdhani",
    zone: "NR",
    source: { code: "NDLS", name: "New Delhi" },
    destination: { code: "DBRG", name: "Dibrugarh" },
    route: [
      { code: "NDLS", name: "New Delhi", arrival: "Start", departure: "20:35", platform: "6", distance: 0, order: 1 },
      { code: "GZB", name: "Ghaziabad", arrival: "21:03", departure: "21:05", platform: "2", distance: 25, order: 2 },
      { code: "CNB", name: "Kanpur Central", arrival: "01:00", departure: "01:10", platform: "8", distance: 441, order: 3 },
      { code: "LJN", name: "Lucknow Junction", arrival: "03:15", departure: "03:25", platform: "4", distance: 516, order: 4 },
      { code: "GD", name: "Gonda Junction", arrival: "05:28", departure: "05:30", platform: "2", distance: 652, order: 5 },
      { code: "GKP", name: "Gorakhpur Junction", arrival: "07:20", departure: "07:35", platform: "7", distance: 765, order: 6 },
      { code: "GHY", name: "Guwahati", arrival: "03:45", departure: "04:00", platform: "2", distance: 2284, order: 7 },
      { code: "DBRG", name: "Dibrugarh", arrival: "23:30", departure: "End", platform: "2", distance: 2421, order: 8 }
    ],
    trainInfo: {
      coaches: 22,
      maxSpeed: 130,
      avgSpeed: 95,
      distance: 2421,
      duration: "27:55",
      classes: ["1A", "2A", "3A"]
    },
    currentStatus: {
      status: "delayed",
      currentStation: { code: "GHY", name: "Guwahati", platform: "2" },
      nextStation: { code: "DBRG", name: "Dibrugarh", eta: "19h 30m", platform: "2" },
      delay: 45,
      currentSpeed: 95,
      location: { type: "Point", coordinates: [91.7362, 26.1445] }
    }
  },
  {
    number: "12951",
    name: "Mumbai Rajdhani Express",
    type: "rajdhani",
    zone: "NR",
    source: { code: "NDLS", name: "New Delhi" },
    destination: { code: "MMCT", name: "Mumbai Central" },
    route: [
      { code: "NDLS", name: "New Delhi", arrival: "Start", departure: "16:55", platform: "1", distance: 0, order: 1 },
      { code: "RTM", name: "Ratlam Junction", arrival: "06:05", departure: "06:10", platform: "3", distance: 663, order: 2 },
      { code: "BRC", name: "Vadodara Junction", arrival: "09:22", departure: "09:27", platform: "4", distance: 913, order: 3 },
      { code: "MMCT", name: "Mumbai Central", arrival: "08:35", departure: "End", platform: "1", distance: 1384, order: 4 }
    ],
    trainInfo: {
      coaches: 24,
      maxSpeed: 130,
      avgSpeed: 120,
      distance: 1384,
      duration: "15:40",
      classes: ["1A", "2A", "3A"]
    },
    currentStatus: {
      status: "on_time",
      currentStation: { code: "BRC", name: "Vadodara Junction", platform: "4" },
      nextStation: { code: "MMCT", name: "Mumbai Central", eta: "5h 8m", platform: "1" },
      delay: 0,
      currentSpeed: 120,
      location: { type: "Point", coordinates: [73.2089, 22.3039] }
    }
  }
];

// Sample station data
const sampleStations = [
  {
    code: "NDLS",
    name: "New Delhi",
    location: {
      state: "Delhi",
      city: "New Delhi",
      coordinates: { type: "Point", coordinates: [77.2220, 28.6418] }
    },
    zone: "NR",
    stationType: "terminal",
    facilities: {
      platforms: 16,
      waitingRoom: true,
      restRoom: true,
      foodCourt: true,
      atm: true,
      wifi: true,
      wheelchairAccess: true,
      bookingCounter: true,
      enquiry: true,
      parking: true
    },
    popularityScore: 100
  },
  {
    code: "BPL",
    name: "Bhopal Junction",
    location: {
      state: "Madhya Pradesh",
      city: "Bhopal",
      coordinates: { type: "Point", coordinates: [77.4126, 23.2599] }
    },
    zone: "WCR",
    stationType: "junction",
    facilities: {
      platforms: 6,
      waitingRoom: true,
      restRoom: true,
      foodCourt: true,
      atm: true,
      wifi: false,
      wheelchairAccess: false,
      bookingCounter: true,
      enquiry: true,
      parking: true
    },
    popularityScore: 75
  },
  {
    code: "GWL",
    name: "Gwalior Junction",
    location: {
      state: "Madhya Pradesh",
      city: "Gwalior",
      coordinates: { type: "Point", coordinates: [78.1828, 26.2183] }
    },
    zone: "NCR",
    stationType: "junction",
    facilities: {
      platforms: 4,
      waitingRoom: true,
      restRoom: false,
      foodCourt: false,
      atm: true,
      wifi: false,
      wheelchairAccess: false,
      bookingCounter: true,
      enquiry: true,
      parking: false
    },
    popularityScore: 60
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/train-tracker', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await Train.deleteMany({});
    await Station.deleteMany({});

    // Insert sample stations
    console.log('Inserting sample stations...');
    await Station.insertMany(sampleStations);
    console.log(`Inserted ${sampleStations.length} stations`);

    // Insert sample trains
    console.log('Inserting sample trains...');
    await Train.insertMany(sampleTrains);
    console.log(`Inserted ${sampleTrains.length} trains`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
