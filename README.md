# Where is My Train - MVP

An MVP (Minimum Viable Product) version of the popular Indian train tracking app "Where is My Train". This application provides real-time train tracking, route information, and live status updates for Indian Railways trains.

## Features

### Core Functionality
- **Train Search**: Search trains by number, name, or station codes
- **Real-time Tracking**: Live train location and status updates
- **Route Timeline**: Complete journey timeline with station details
- **Status Updates**: On-time, delayed, and cancellation information
- **Live Maps**: Simulated real-time train positioning

### UI Components
- **Modern Interface**: Clean, responsive design similar to the original app
- **Interactive Cards**: Train information cards with quick actions
- **Live Indicators**: Real-time status with animated indicators
- **Route Visualization**: Timeline-based journey tracking
- **Mobile Responsive**: Works on all device sizes

## Tech Stack

- **Frontend**: React 18 with functional components and hooks
- **Routing**: React Router DOM for navigation
- **Icons**: Lucide React for modern icons
- **Styling**: Custom CSS with modern design patterns
- **Data**: Mock data service simulating real Indian Railways data

## Project Structure

```
src/
├── components/
│   ├── Header.js          # Navigation header
│   ├── Home.js            # Main page with search and train list
│   ├── TrainDetails.js    # Detailed train information and route
│   └── LiveTracking.js    # Real-time tracking page
├── data/
│   └── mockData.js        # Mock train data and API simulation
├── App.js                 # Main application component
├── App.css                # Global styles
├── index.js               # Application entry point
└── index.css              # Base styles
```

## Installation and Setup

1. **Install Dependencies**:
   ```bash
   cd train-tracker-mvp
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm start
   ```

3. **Access Application**:
   Open http://localhost:3000 in your browser

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm run build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm run eject` - Ejects from Create React App (one-way operation)

## Sample Data

The app includes mock data for 6 popular Indian trains:

1. **12002** - Bhopal Shatabdi Express (NDLS → BPL)
2. **12424** - Dibrugarh Rajdhani Express (NDLS → DBRG)
3. **12951** - Mumbai Rajdhani Express (NDLS → MMCT)
4. **22691** - Rajdhani Express (NDLS → SBC)
5. **12801** - Purushottam Express (NDLS → PURI)
6. **12009** - Kalka Shatabdi Express (NDLS → KLK)

## Key Features Implemented

### 1. Train Search and Listing
- Search functionality across train numbers, names, and stations
- Grid layout with train cards showing essential information
- Status indicators (On Time, Delayed, Cancelled)
- Quick action buttons for details and live tracking

### 2. Train Details Page
- Complete train information including timings, coaches, speed
- Interactive route timeline with station-wise breakdown
- Current location highlighting
- Platform information and distance markers

### 3. Live Tracking
- Real-time status updates with animated indicators
- Simulated GPS coordinates and train movement
- Current speed, delay, and ETA information
- Map placeholder for future integration
- Next station information with platform details

### 4. Real-time Simulation
- Mock GPS coordinate updates every 30 seconds
- Simulated train movement and status changes
- Live timestamp updates
- Realistic delay and timing calculations

## Future Enhancements

To make this a production-ready application, consider adding:

1. **Real API Integration**:
   - Connect to Indian Railways NTES API
   - Real GPS data integration
   - Live platform and schedule updates

2. **Enhanced Features**:
   - User authentication and saved trains
   - Push notifications for delays/arrivals
   - Offline caching for better performance
   - Share journey functionality

3. **Map Integration**:
   - Google Maps or OpenStreetMap integration
   - Real-time train markers and route visualization
   - Station markers and information

4. **Advanced UI**:
   - Progressive Web App (PWA) capabilities
   - Dark mode support
   - Advanced filtering and sorting options
   - Historical data and analytics

## Performance Considerations

- Component-level state management for efficient re-renders
- Mock data simulation for realistic real-time updates
- Responsive design for all screen sizes
- Optimized CSS for fast loading

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

This is an MVP demonstration project. For production use, ensure proper:
- Error handling and validation
- API security and rate limiting
- User data privacy compliance
- Accessibility standards (WCAG)
- Performance optimization

---

**Note**: This is a demonstration MVP using mock data. For production use with real Indian Railways data, you would need to integrate with official APIs and handle real-time data sources appropriately.
