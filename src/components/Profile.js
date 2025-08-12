import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Settings, Heart, History } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState({
    firstName: user?.profile?.firstName || '',
    lastName: user?.profile?.lastName || '',
    phone: user?.profile?.phone || ''
  });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    await updateProfile(profileData);
  };

  const handleChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="container">
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-container">
          <div className="profile-sidebar">
            <div className="profile-header">
              <div className="profile-avatar">
                <User size={48} />
              </div>
              <h2>{user.username}</h2>
              <p>{user.email}</p>
            </div>

            <nav className="profile-nav">
              <button 
                className={`profile-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <User size={20} />
                Profile
              </button>
              <button 
                className={`profile-nav-item ${activeTab === 'favorites' ? 'active' : ''}`}
                onClick={() => setActiveTab('favorites')}
              >
                <Heart size={20} />
                Favorite Trains
              </button>
              <button 
                className={`profile-nav-item ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                <History size={20} />
                Travel History
              </button>
              <button 
                className={`profile-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                <Settings size={20} />
                Settings
              </button>
            </nav>
          </div>

          <div className="profile-content">
            {activeTab === 'profile' && (
              <div className="profile-section">
                <h3>Profile Information</h3>
                <form onSubmit={handleProfileSubmit} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="firstName">First Name</label>
                      <div className="input-container">
                        <User size={20} className="input-icon" />
                        <input
                          id="firstName"
                          name="firstName"
                          type="text"
                          value={profileData.firstName}
                          onChange={handleChange}
                          placeholder="First name"
                          className="profile-input"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="lastName">Last Name</label>
                      <div className="input-container">
                        <User size={20} className="input-icon" />
                        <input
                          id="lastName"
                          name="lastName"
                          type="text"
                          value={profileData.lastName}
                          onChange={handleChange}
                          placeholder="Last name"
                          className="profile-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <div className="input-container">
                      <Mail size={20} className="input-icon" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={user.email}
                        disabled
                        className="profile-input disabled"
                      />
                    </div>
                    <small>Email cannot be changed</small>
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <div className="input-container">
                      <Phone size={20} className="input-icon" />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={profileData.phone}
                        onChange={handleChange}
                        placeholder="Enter phone number"
                        className="profile-input"
                      />
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="profile-button">
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'favorites' && (
              <div className="profile-section">
                <h3>Favorite Trains</h3>
                <div className="favorites-list">
                  {user.favoriteTrains && user.favoriteTrains.length > 0 ? (
                    user.favoriteTrains.map((train, index) => (
                      <div key={index} className="favorite-item">
                        <div className="favorite-info">
                          <h4>{train.trainNumber} - {train.trainName}</h4>
                          <p>{train.route}</p>
                        </div>
                        <button className="remove-favorite">Remove</button>
                      </div>
                    ))
                  ) : (
                    <p className="empty-state">No favorite trains yet. Start tracking trains to add them to favorites!</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="profile-section">
                <h3>Travel History</h3>
                <div className="history-list">
                  {user.travelHistory && user.travelHistory.length > 0 ? (
                    user.travelHistory.map((trip, index) => (
                      <div key={index} className="history-item">
                        <div className="history-info">
                          <h4>{trip.trainNumber} - {trip.trainName}</h4>
                          <p>{trip.from} → {trip.to}</p>
                          <small>{new Date(trip.date).toLocaleDateString()}</small>
                        </div>
                        <span className={`history-status ${trip.status.toLowerCase()}`}>
                          {trip.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="empty-state">No travel history yet. Your train journeys will appear here!</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="profile-section">
                <h3>Settings</h3>
                <div className="settings-list">
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Email Notifications</h4>
                      <p>Receive notifications about train delays and updates</p>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked={user.preferences?.notifications?.email} />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Push Notifications</h4>
                      <p>Get real-time alerts on your device</p>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked={user.preferences?.notifications?.push} />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Theme</h4>
                      <p>Choose your preferred theme</p>
                    </div>
                    <select className="setting-select" defaultValue={user.preferences?.theme || 'light'}>
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
