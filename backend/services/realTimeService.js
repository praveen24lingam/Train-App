const Train = require('../models/Train');

// Function to simulate real-time train updates
const initializeRealTimeUpdates = (io) => {
  console.log('Initializing real-time updates service...');

  // Update train locations every 30 seconds
  setInterval(async () => {
    try {
      const activeTrains = await Train.find({
        'currentStatus.status': { $in: ['on_time', 'delayed'] }
      }).limit(20); // Limit to 20 active trains for performance

      for (const train of activeTrains) {
        // Simulate location updates
        const currentCoords = train.currentStatus.location.coordinates;
        
        // Small random movement
        const newLat = currentCoords[1] + (Math.random() - 0.5) * 0.01;
        const newLng = currentCoords[0] + (Math.random() - 0.5) * 0.01;
        const newSpeed = Math.max(0, train.currentStatus.currentSpeed + (Math.random() - 0.5) * 10);

        // Update train location
        await train.updateLocation(newLng, newLat, Math.round(newSpeed));

        // Emit update to clients tracking this train
        io.to(`train-${train.number}`).emit('train-update', {
          trainNumber: train.number,
          location: {
            latitude: newLat,
            longitude: newLng
          },
          speed: Math.round(newSpeed),
          lastUpdated: new Date().toISOString(),
          currentStation: train.currentStatus.currentStation
        });

        // Simulate occasional delays
        if (Math.random() < 0.1) { // 10% chance
          const delayChange = Math.floor(Math.random() * 10) - 5; // -5 to +5 minutes
          const newDelay = Math.max(0, train.currentStatus.delay + delayChange);
          
          if (newDelay !== train.currentStatus.delay) {
            train.currentStatus.delay = newDelay;
            train.currentStatus.status = newDelay > 0 ? 'delayed' : 'on_time';
            await train.save();

            // Emit delay update
            io.to(`train-${train.number}`).emit('delay-update', {
              trainNumber: train.number,
              delay: newDelay,
              status: train.currentStatus.status,
              message: newDelay > 0 
                ? `Train ${train.number} is running ${newDelay} minutes late`
                : `Train ${train.number} is back on time`
            });
          }
        }
      }
    } catch (error) {
      console.error('Real-time update error:', error);
    }
  }, 30000); // Every 30 seconds

  // Simulate station arrivals/departures every 2 minutes
  setInterval(async () => {
    try {
      const trains = await Train.find({
        'currentStatus.status': { $in: ['on_time', 'delayed'] }
      }).limit(5);

      for (const train of trains) {
        if (Math.random() < 0.3 && train.route.length > 0) { // 30% chance
          const currentStationIndex = train.route.findIndex(
            station => station.code === train.currentStatus.currentStation?.code
          );

          if (currentStationIndex >= 0 && currentStationIndex < train.route.length - 1) {
            // Move to next station
            const nextStation = train.route[currentStationIndex + 1];
            
            train.currentStatus.currentStation = {
              code: nextStation.code,
              name: nextStation.name,
              platform: nextStation.platform
            };

            if (currentStationIndex + 2 < train.route.length) {
              const stationAfterNext = train.route[currentStationIndex + 2];
              train.currentStatus.nextStation = {
                code: stationAfterNext.code,
                name: stationAfterNext.name,
                eta: '30 mins', // Simplified ETA
                platform: stationAfterNext.platform
              };
            }

            await train.save();

            // Emit station update
            io.to(`train-${train.number}`).emit('station-update', {
              trainNumber: train.number,
              currentStation: train.currentStatus.currentStation,
              nextStation: train.currentStatus.nextStation,
              message: `Train ${train.number} has arrived at ${nextStation.name}`
            });
          }
        }
      }
    } catch (error) {
      console.error('Station update error:', error);
    }
  }, 120000); // Every 2 minutes
};

module.exports = {
  initializeRealTimeUpdates
};
