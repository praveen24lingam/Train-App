# Where is My Train - Complete Full-Stack Application

🚂 **A comprehensive train tracking application built with MERN Stack**

## 🎯 Overview

This is a complete, production-ready full-stack implementation of the popular "Where is My Train" app, featuring real-time train tracking, user authentication, notifications, and comprehensive train management.

## 🏗️ Architecture

### Backend (Node.js + Express + MongoDB)
- **RESTful API** with comprehensive endpoints
- **Real-time updates** via Socket.IO
- **JWT Authentication** with refresh tokens
- **MongoDB** for data persistence
- **Rate limiting** and security middleware
- **Input validation** and error handling

### Frontend (React + Context API)
- **Modern React** with hooks and functional components
- **Context API** for state management
- **Real-time updates** with Socket.IO client
- **Responsive design** for all devices
- **Toast notifications** for user feedback

## 🚀 Features

### 🔐 Authentication & User Management
- ✅ **User Registration & Login**
- ✅ **JWT Token Authentication** with auto-refresh
- ✅ **Password Security** with bcrypt hashing
- ✅ **Account lockout** after failed attempts
- ✅ **Profile Management** (name, phone, preferences)
- ✅ **Password Change** functionality

### 🚆 Train Management
- ✅ **Comprehensive Train Database** with route information
- ✅ **Advanced Search** (by number, name, station codes)
- ✅ **Real-time Status Updates** (on-time, delayed, cancelled)
- ✅ **Live GPS Tracking** simulation
- ✅ **Route Timeline** with station details
- ✅ **Train Analytics** (popularity, punctuality scores)

### 📍 Real-time Features
- ✅ **Live Location Updates** every 30 seconds
- ✅ **Socket.IO Integration** for real-time communication
- ✅ **Delay Notifications** and status changes
- ✅ **Station Arrival/Departure** alerts
- ✅ **Train Movement Simulation**

### 👤 User Features
- ✅ **Favorite Trains** management
- ✅ **Travel History** tracking
- ✅ **Personal Notifications** system
- ✅ **User Preferences** (theme, notifications)
- ✅ **Dashboard** with personalized content

### 📱 Additional Features
- ✅ **Responsive Design** for mobile/desktop
- ✅ **Toast Notifications** for user feedback
- ✅ **Error Handling** with user-friendly messages
- ✅ **Loading States** and skeleton screens
- ✅ **Search Autocomplete** and suggestions

## 🛠️ Technology Stack

### Backend Technologies
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **Socket.IO** - Real-time communication
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **Helmet** - Security middleware
- **Rate Limiting** - API protection

### Frontend Technologies
- **React 18** - Frontend library
- **Context API** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time updates
- **React Hook Form** - Form handling
- **React Hot Toast** - Notifications
- **Lucide React** - Icon library

## 📂 Project Structure

```
train-tracker-mvp/
├── backend/                    # Backend API server
│   ├── models/                # Database models
│   │   ├── User.js           # User model with auth
│   │   ├── Train.js          # Train model with tracking
│   │   └── Station.js        # Station model
│   ├── routes/               # API routes
│   │   ├── auth.js          # Authentication routes
│   │   ├── trains.js        # Train management routes
│   │   ├── users.js         # User management routes
│   │   └── notifications.js  # Notification routes
│   ├── middleware/           # Custom middleware
│   │   ├── auth.js          # JWT authentication
│   │   └── errorHandler.js   # Error handling
│   ├── services/            # Business logic
│   │   └── realTimeService.js # Socket.IO real-time updates
│   ├── scripts/             # Utility scripts
│   │   └── seedDatabase.js   # Database seeding
│   ├── server.js            # Main server file
│   ├── package.json         # Backend dependencies
│   └── .env.example         # Environment variables
├── src/                      # Frontend React app
│   ├── components/          # React components
│   │   ├── Header.js        # Navigation header
│   │   ├── Home.js          # Main dashboard
│   │   ├── TrainDetails.js  # Train information
│   │   └── LiveTracking.js  # Real-time tracking
│   ├── context/             # React context
│   │   └── AuthContext.js   # Authentication state
│   ├── services/            # API services
│   │   └── api.js           # API configuration
│   ├── data/                # Mock data (legacy)
│   ├── App.js               # Main app component
│   └── App.css              # Global styles
├── public/                   # Static assets
├── setup-and-run.bat        # Windows setup script
└── package.json             # Frontend dependencies
```

## ⚡ Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

### 🚀 Automated Setup (Windows)
1. **Run the setup script**:
   ```bash
   setup-and-run.bat
   ```

### 🔧 Manual Setup

1. **Clone and Install**:
   ```bash
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   ```

2. **Configure Environment**:
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your MongoDB URI and JWT secrets
   ```

3. **Start MongoDB**:
   ```bash
   # Start MongoDB service
   mongod
   ```

4. **Seed Database**:
   ```bash
   cd backend
   npm run seed
   ```

5. **Start Servers**:
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend  
   cd ..
   npm start
   ```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Trains
- `GET /api/trains` - Get all trains (with pagination)
- `GET /api/trains/search` - Search trains
- `GET /api/trains/:number` - Get train details
- `GET /api/trains/:number/route` - Get train route
- `GET /api/trains/:number/live` - Get live tracking data
- `GET /api/trains/:number/alerts` - Get train alerts
- `POST /api/trains/:number/track` - Start tracking train

### Users
- `GET /api/users/favorites` - Get favorite trains
- `POST /api/users/favorites` - Add favorite train
- `DELETE /api/users/favorites/:number` - Remove favorite
- `GET /api/users/history` - Get travel history
- `GET /api/users/notifications` - Get notifications
- `PUT /api/users/preferences` - Update preferences

## 🔌 Real-time Events

### Socket.IO Events
- `train-update` - Live train location updates
- `delay-update` - Train delay notifications
- `station-update` - Station arrival/departure
- `join-train-tracking` - Join train tracking room
- `leave-train-tracking` - Leave train tracking room

## 🗄️ Database Schema

### User Schema
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  profile: {
    firstName: String,
    lastName: String,
    phone: String
  },
  preferences: {
    notifications: Object,
    defaultStations: Object,
    theme: String
  },
  favoriteTrains: Array,
  travelHistory: Array,
  notifications: Array
}
```

### Train Schema
```javascript
{
  number: String,
  name: String,
  type: String,
  source: Object,
  destination: Object,
  route: [Object],
  currentStatus: {
    status: String,
    currentStation: Object,
    nextStation: Object,
    delay: Number,
    location: GeoJSON
  },
  analytics: {
    popularityScore: Number,
    punctualityScore: Number,
    searchCount: Number
  }
}
```

## 🔒 Security Features

- **JWT Authentication** with secure token storage
- **Password Hashing** with bcrypt (12 rounds)
- **Rate Limiting** to prevent abuse
- **Input Validation** with express-validator
- **CORS Protection** with proper origin handling
- **Helmet.js** for security headers
- **Account Lockout** after failed login attempts

## 📱 Frontend Features

### Authentication Flow
1. **Registration/Login** with validation
2. **Automatic token refresh**
3. **Persistent login state**
4. **Secure logout**

### Train Tracking
1. **Real-time location updates**
2. **Interactive route timeline**
3. **Live delay notifications**
4. **Favorite train management**

### User Experience
1. **Toast notifications** for all actions
2. **Loading states** for async operations
3. **Error handling** with user-friendly messages
4. **Responsive design** for all devices

## 🚀 Deployment

### Backend Deployment (e.g., Heroku)
1. Set environment variables
2. Configure MongoDB connection
3. Deploy with `npm start`

### Frontend Deployment (e.g., Netlify)
1. Build with `npm run build`
2. Set API URL environment variable
3. Deploy build folder

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **Indian Railways** for inspiration
- **MongoDB** for the database
- **React** team for the frontend framework
- **Express.js** community for the backend framework

---

## 🚂 Ready to Track Trains!

Your full-stack train tracking application is now complete with:

✅ **Real-time tracking** with Socket.IO
✅ **User authentication** and profiles  
✅ **Comprehensive API** with 20+ endpoints
✅ **Modern React frontend** with Context API
✅ **MongoDB database** with proper schemas
✅ **Security best practices**
✅ **Production-ready architecture**

**Access your application at:**
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000
- **API Docs**: Available via endpoints

Happy tracking! 🎉
