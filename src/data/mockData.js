// Mock data service for the train tracking app

export const mockTrains = [
  {
    number: "12002",
    name: "Bhopal Shatabdi Express",
    from: "New Delhi",
    fromCode: "NDLS",
    to: "Bhopal",
    toCode: "BPL",
    departure: "06:00",
    arrival: "14:30",
    status: "On Time",
    delay: 0,
    currentStation: "Gwalior Junction",
    currentStationCode: "GWL",
    nextStation: "Jhansi Junction",
    platform: "4",
    coaches: 16,
    distance: 707,
    speed: 110
  },
  {
    number: "12424",
    name: "Dibrugarh Rajdhani Express",
    from: "New Delhi",
    fromCode: "NDLS",
    to: "Dibrugarh",
    toCode: "DBRG",
    departure: "20:35",
    arrival: "23:30",
    status: "Delayed",
    delay: 45,
    currentStation: "Guwahati",
    currentStationCode: "GHY",
    nextStation: "Dibrugarh",
    platform: "2",
    coaches: 22,
    distance: 2421,
    speed: 95
  },
  {
    number: "12951",
    name: "Mumbai Rajdhani Express",
    from: "New Delhi",
    fromCode: "NDLS",
    to: "Mumbai Central",
    toCode: "MMCT",
    departure: "16:55",
    arrival: "08:35",
    status: "On Time",
    delay: 0,
    currentStation: "Vadodara Junction",
    currentStationCode: "BRC",
    nextStation: "Mumbai Central",
    platform: "1",
    coaches: 24,
    distance: 1384,
    speed: 120
  },
  {
    number: "22691",
    name: "Rajdhani Express",
    from: "New Delhi",
    fromCode: "NDLS", 
    to: "Bangalore City",
    toCode: "SBC",
    departure: "20:00",
    arrival: "10:15",
    status: "Delayed",
    delay: 30,
    currentStation: "Secunderabad Junction",
    currentStationCode: "SC",
    nextStation: "Kacheguda",
    platform: "6",
    coaches: 20,
    distance: 2444,
    speed: 105
  },
  {
    number: "12801",
    name: "Purushottam Express",
    from: "New Delhi",
    fromCode: "NDLS",
    to: "Puri",
    toCode: "PURI",
    departure: "17:50",
    arrival: "11:45",
    status: "Cancelled",
    delay: 0,
    currentStation: "New Delhi",
    currentStationCode: "NDLS",
    nextStation: "Ghaziabad",
    platform: "-",
    coaches: 24,
    distance: 1815,
    speed: 0
  },
  {
    number: "12009",
    name: "Kalka Shatabdi Express",
    from: "New Delhi",
    fromCode: "NDLS",
    to: "Kalka",
    toCode: "KLK",
    departure: "07:40",
    arrival: "12:00",
    status: "On Time",
    delay: 0,
    currentStation: "Ambala Cantonment",
    currentStationCode: "UMB",
    nextStation: "Kalka",
    platform: "3",
    coaches: 12,
    distance: 303,
    speed: 85
  }
];

export const getTrainDetails = (trainNumber) => {
  return mockTrains.find(train => train.number === trainNumber);
};

export const searchTrains = (query) => {
  if (!query) return mockTrains;
  
  const lowerQuery = query.toLowerCase();
  return mockTrains.filter(train => 
    train.number.includes(query) ||
    train.name.toLowerCase().includes(lowerQuery) ||
    train.from.toLowerCase().includes(lowerQuery) ||
    train.to.toLowerCase().includes(lowerQuery) ||
    train.fromCode.toLowerCase().includes(lowerQuery) ||
    train.toCode.toLowerCase().includes(lowerQuery)
  );
};

export const getTrainRoute = (trainNumber) => {
  const routes = {
    "12002": [
      { station: "New Delhi", code: "NDLS", arrival: "Start", departure: "06:00", platform: "16", distance: 0, completed: true },
      { station: "Ghaziabad", code: "GZB", arrival: "06:30", departure: "06:32", platform: "5", distance: 25, completed: true },
      { station: "Aligarh Junction", code: "ALJN", arrival: "07:38", departure: "07:40", platform: "4", distance: 128, completed: true },
      { station: "Tundla Junction", code: "TDL", arrival: "08:33", departure: "08:35", platform: "3", distance: 203, completed: true },
      { station: "Gwalior Junction", code: "GWL", arrival: "10:38", departure: "10:43", platform: "2", distance: 343, completed: false, current: true },
      { station: "Jhansi Junction", code: "JHS", arrival: "12:05", departure: "12:15", platform: "1", distance: 415, completed: false },
      { station: "Lalitpur", code: "LAR", arrival: "12:52", departure: "12:54", platform: "2", distance: 472, completed: false },
      { station: "Bina Junction", code: "BINA", arrival: "13:48", departure: "13:50", platform: "3", distance: 565, completed: false },
      { station: "Bhopal Junction", code: "BPL", arrival: "14:30", departure: "End", platform: "4", distance: 707, completed: false }
    ],
    "12424": [
      { station: "New Delhi", code: "NDLS", arrival: "Start", departure: "20:35", platform: "6", distance: 0, completed: true },
      { station: "Ghaziabad", code: "GZB", arrival: "21:03", departure: "21:05", platform: "2", distance: 25, completed: true },
      { station: "Kanpur Central", code: "CNB", arrival: "01:00", departure: "01:10", platform: "8", distance: 441, completed: true },
      { station: "Lucknow Junction", code: "LJN", arrival: "03:15", departure: "03:25", platform: "4", distance: 516, completed: true },
      { station: "Gonda Junction", code: "GD", arrival: "05:28", departure: "05:30", platform: "2", distance: 652, completed: true },
      { station: "Gorakhpur Junction", code: "GKP", arrival: "07:20", departure: "07:35", platform: "7", distance: 765, completed: true },
      { station: "Chhapra Junction", code: "CPR", arrival: "09:43", departure: "09:48", platform: "3", distance: 927, completed: true },
      { station: "Muzaffarpur Junction", code: "MFP", arrival: "11:20", departure: "11:25", platform: "6", distance: 1025, completed: true },
      { station: "Darbhanga Junction", code: "DBG", arrival: "12:50", departure: "12:55", platform: "2", distance: 1127, completed: true },
      { station: "Katihar Junction", code: "KIR", arrival: "16:05", departure: "16:15", platform: "4", distance: 1456, completed: true },
      { station: "New Jalpaiguri", code: "NJP", arrival: "19:45", departure: "20:00", platform: "3", distance: 1739, completed: true },
      { station: "New Cooch Behar", code: "NCB", arrival: "21:48", departure: "21:50", platform: "1", distance: 1863, completed: true },
      { station: "Alipurduar Junction", code: "APDJ", arrival: "22:30", departure: "22:35", platform: "2", distance: 1925, completed: true },
      { station: "Kokrajhar", code: "KOJ", arrival: "00:23", departure: "00:25", platform: "1", distance: 2089, completed: true },
      { station: "New Bongaigaon", code: "NBQ", arrival: "01:15", departure: "01:20", platform: "3", distance: 2156, completed: true },
      { station: "Guwahati", code: "GHY", arrival: "03:45", departure: "04:00", platform: "2", distance: 2284, completed: false, current: true },
      { station: "Dibrugarh", code: "DBRG", arrival: "23:30", departure: "End", platform: "2", distance: 2421, completed: false }
    ]
  };
  
  return routes[trainNumber] || [];
};

export const getLiveTrackingData = (trainNumber) => {
  const train = getTrainDetails(trainNumber);
  if (!train) return null;
  
  return {
    ...train,
    lastUpdated: new Date().toISOString(),
    coordinates: { lat: 28.6139, lng: 77.2090 }, // Mock coordinates
    nextStationETA: "45 mins",
    averageSpeed: train.speed,
    distanceCovered: Math.floor(train.distance * 0.6), // Mock progress
    distanceRemaining: Math.ceil(train.distance * 0.4)
  };
};

// Simulate real-time updates
export const simulateTrainMovement = (trainNumber, callback) => {
  const interval = setInterval(() => {
    const liveData = getLiveTrackingData(trainNumber);
    if (liveData) {
      // Simulate small coordinate changes
      liveData.coordinates.lat += (Math.random() - 0.5) * 0.01;
      liveData.coordinates.lng += (Math.random() - 0.5) * 0.01;
      liveData.lastUpdated = new Date().toISOString();
      callback(liveData);
    }
  }, 30000); // Update every 30 seconds
  
  return interval;
};
