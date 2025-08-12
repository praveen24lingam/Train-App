import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Users, Gauge, Navigation, CheckCircle } from 'lucide-react';
import { getTrainDetails, getTrainRoute } from '../data/mockData';

const TrainDetails = () => {
  const { trainNumber } = useParams();
  const navigate = useNavigate();
  const [train, setTrain] = useState(null);
  const [route, setRoute] = useState([]);

  useEffect(() => {
    const trainData = getTrainDetails(trainNumber);
    if (trainData) {
      setTrain(trainData);
      setRoute(getTrainRoute(trainNumber));
    }
  }, [trainNumber]);

  if (!train) {
    return (
      <div className="train-details">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Train not found</p>
          <button onClick={() => navigate('/')} className="action-btn btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case 'on time':
        return 'status-ontime';
      case 'delayed':
        return 'status-delayed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-ontime';
    }
  };

  const RouteItem = ({ station, isLast }) => (
    <div className="timeline-item">
      <div className={`timeline-dot ${station.completed ? 'completed' : ''} ${station.current ? 'current' : ''}`}></div>
      <div className="station-info">
        <div>
          <div className="station-name">{station.station}</div>
          <div className="station-code">({station.code}) • {station.distance} km</div>
        </div>
        <div className="station-timing">
          {station.arrival !== 'Start' && <span className="arrival-time">Arr: {station.arrival}</span>}
          {station.departure !== 'End' && <span className="departure-time">Dep: {station.departure}</span>}
          {station.platform !== '-' && <div className="platform">Platform {station.platform}</div>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="train-details">
      <div className="details-header">
        <button 
          onClick={() => navigate('/')} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: '#667eea', 
            cursor: 'pointer', 
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '1rem'
          }}
        >
          <ArrowLeft size={20} /> Back to Home
        </button>
        
        <h1 className="details-title">{train.number} - {train.name}</h1>
        <p className="details-subtitle">{train.from} → {train.to}</p>
        
        <div className={`details-status ${getStatusClass(train.status)}`}>
          <CheckCircle size={16} />
          {train.status}
          {train.delay > 0 && ` (Delayed by ${train.delay} minutes)`}
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '1rem', 
          marginTop: '2rem',
          padding: '1rem',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <Clock size={20} style={{ color: '#667eea', marginBottom: '0.5rem' }} />
            <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Departure</div>
            <div style={{ fontWeight: 'bold' }}>{train.departure}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Clock size={20} style={{ color: '#667eea', marginBottom: '0.5rem' }} />
            <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Arrival</div>
            <div style={{ fontWeight: 'bold' }}>{train.arrival}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Users size={20} style={{ color: '#667eea', marginBottom: '0.5rem' }} />
            <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Coaches</div>
            <div style={{ fontWeight: 'bold' }}>{train.coaches}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Gauge size={20} style={{ color: '#667eea', marginBottom: '0.5rem' }} />
            <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Max Speed</div>
            <div style={{ fontWeight: 'bold' }}>{train.speed} km/h</div>
          </div>
        </div>

        {train.status !== 'Cancelled' && (
          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            backgroundColor: '#e3f2fd', 
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <MapPin size={16} style={{ color: '#1976d2' }} />
            <span style={{ color: '#1976d2' }}>
              Currently at: <strong>{train.currentStation} ({train.currentStationCode})</strong>
            </span>
          </div>
        )}

        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => navigate(`/live/${train.number}`)}
            className="action-btn btn-primary"
            style={{ flex: 1 }}
          >
            <Navigation size={16} />
            Live Tracking
          </button>
        </div>
      </div>

      {route.length > 0 && (
        <div className="journey-timeline">
          <h2 style={{ marginBottom: '2rem', color: '#2c3e50' }}>Journey Timeline</h2>
          {route.map((station, index) => (
            <RouteItem 
              key={station.code} 
              station={station} 
              isLast={index === route.length - 1} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TrainDetails;
