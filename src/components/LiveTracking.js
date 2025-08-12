import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Gauge, Navigation, AlertTriangle, List } from 'lucide-react';
import { getLiveTrackingData, simulateTrainMovement } from '../data/mockData';

const LiveTracking = () => {
  const { trainNumber } = useParams();
  const navigate = useNavigate();
  const [liveData, setLiveData] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    // Initial data load
    const data = getLiveTrackingData(trainNumber);
    if (data) {
      setLiveData(data);
      setLastUpdated(new Date().toLocaleTimeString());
    }

    // Start simulation
    const interval = simulateTrainMovement(trainNumber, (updatedData) => {
      setLiveData(updatedData);
      setLastUpdated(new Date().toLocaleTimeString());
    });

    return () => clearInterval(interval);
  }, [trainNumber]);

  if (!liveData) {
    return (
      <div className="live-tracking">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Train not found or tracking unavailable</p>
          <button onClick={() => navigate('/')} className="action-btn btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const formatCoordinates = (lat, lng) => {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  };

  return (
    <div className="live-tracking">
      <div className="live-status">
        <button 
          onClick={() => navigate('/')} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: '#667eea', 
            cursor: 'pointer', 
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '1rem'
          }}
        >
          <ArrowLeft size={20} /> Back to Home
        </button>

        <div className="live-indicator">
          <div className="pulse"></div>
          LIVE TRACKING
        </div>
        
        <h1 className="current-location">
          {liveData.number} - {liveData.name}
        </h1>
        
        <p style={{ color: '#7f8c8d', marginBottom: '1rem' }}>
          {liveData.from} → {liveData.to}
        </p>

        {liveData.status !== 'Cancelled' && (
          <div style={{ 
            background: '#e8f5e8', 
            border: '1px solid #4caf50', 
            borderRadius: '8px', 
            padding: '1rem', 
            marginBottom: '1rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <MapPin size={16} style={{ color: '#4caf50' }} />
              <strong style={{ color: '#2e7d32' }}>Current Location</strong>
            </div>
            <div style={{ color: '#2e7d32', fontSize: '1.1rem' }}>
              {liveData.currentStation} ({liveData.currentStationCode})
            </div>
            <div style={{ color: '#555', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Coordinates: {formatCoordinates(liveData.coordinates.lat, liveData.coordinates.lng)}
            </div>
          </div>
        )}

        <div style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>
          Last updated: {lastUpdated}
        </div>
      </div>

      <div className="map-placeholder">
        <div style={{ textAlign: 'center' }}>
          <MapPin size={48} style={{ marginBottom: '1rem', color: '#6c757d' }} />
          <div>Interactive Map View</div>
          <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Train location: {formatCoordinates(liveData.coordinates.lat, liveData.coordinates.lng)}
          </div>
          <div style={{ fontSize: '0.8rem', marginTop: '1rem', color: '#6c757d' }}>
            In a real application, this would show Google Maps or similar with live train position
          </div>
        </div>
      </div>

      <div className="quick-stats">
        <div className="stat-card">
          <div className="stat-value">{liveData.speed}</div>
          <div className="stat-label">Current Speed (km/h)</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{liveData.delay || 0}</div>
          <div className="stat-label">Delay (minutes)</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{liveData.nextStationETA}</div>
          <div className="stat-label">Next Station ETA</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{liveData.distanceCovered}</div>
          <div className="stat-label">Distance Covered (km)</div>
        </div>
      </div>

      {liveData.status !== 'Cancelled' && (
        <div style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '12px', 
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          marginTop: '2rem' 
        }}>
          <h3 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Next Station</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Navigation size={24} style={{ color: '#667eea' }} />
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#2c3e50' }}>
                {liveData.nextStation}
              </div>
              <div style={{ color: '#7f8c8d' }}>
                Expected arrival: {liveData.nextStationETA}
              </div>
              {liveData.platform && liveData.platform !== '-' && (
                <div style={{ color: '#667eea', marginTop: '0.25rem' }}>
                  Platform {liveData.platform}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {liveData.status === 'Delayed' && (
        <div style={{ 
          background: '#fff3cd', 
          border: '1px solid #ffeaa7', 
          borderRadius: '8px', 
          padding: '1rem', 
          marginTop: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertTriangle size={20} style={{ color: '#d4a853' }} />
          <span style={{ color: '#856404' }}>
            This train is currently running {liveData.delay} minutes late
          </span>
        </div>
      )}

      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        marginTop: '2rem' 
      }}>
        <button 
          onClick={() => navigate(`/train/${liveData.number}`)}
          className="action-btn btn-secondary"
          style={{ flex: 1 }}
        >
          <List size={16} />
          View Full Route
        </button>
      </div>
    </div>
  );
};

export default LiveTracking;
