import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Train, Clock, MapPin, ArrowRight, Eye, Navigation } from 'lucide-react';
import { mockTrains, searchTrains } from '../data/mockData';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [trains, setTrains] = useState(mockTrains);
  const navigate = useNavigate();

  useEffect(() => {
    setTrains(searchTrains(searchQuery));
  }, [searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    setTrains(searchTrains(searchQuery));
  };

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

  const TrainCard = ({ train }) => (
    <div className="train-card" onClick={() => navigate(`/train/${train.number}`)}>
      <div className="train-header">
        <div className="train-info">
          <h3>{train.number} - {train.name}</h3>
          <p>{train.from} → {train.to}</p>
        </div>
        <div className={`train-status ${getStatusClass(train.status)}`}>
          {train.status}
          {train.delay > 0 && ` (+${train.delay}m)`}
        </div>
      </div>
      
      <div className="train-route">
        <span><strong>{train.fromCode}</strong></span>
        <ArrowRight className="route-arrow" size={20} />
        <span><strong>{train.toCode}</strong></span>
      </div>

      <div className="train-timing">
        <div className="timing-item">
          <div className="label">Departure</div>
          <div className="time">{train.departure}</div>
        </div>
        <div className="timing-item">
          <div className="label">Arrival</div>
          <div className="time">{train.arrival}</div>
        </div>
      </div>

      {train.status !== 'Cancelled' && (
        <div style={{ color: '#667eea', fontSize: '0.9rem', marginTop: '0.5rem' }}>
          <MapPin size={16} style={{ display: 'inline', marginRight: '0.25rem' }} />
          Currently at: {train.currentStation} ({train.currentStationCode})
        </div>
      )}

      <div className="train-actions">
        <button 
          className="action-btn btn-primary"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/train/${train.number}`);
          }}
        >
          <Eye size={16} />
          View Details
        </button>
        <button 
          className="action-btn btn-secondary"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/live/${train.number}`);
          }}
        >
          <Navigation size={16} />
          Live Track
        </button>
      </div>
    </div>
  );

  return (
    <div className="home">
      <div className="search-section">
        <h1 className="search-title">Track Your Train</h1>
        <form onSubmit={handleSearch} className="search-container">
          <input
            type="text"
            placeholder="Enter train number, name, or station..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-btn">
            <Search size={20} />
            Search
          </button>
        </form>
      </div>

      <div className="trains-section">
        <h2 className="section-title">
          <Train size={24} />
          {searchQuery ? `Search Results (${trains.length})` : 'Popular Trains'}
        </h2>
        <div className="trains-grid">
          {trains.map((train) => (
            <TrainCard key={train.number} train={train} />
          ))}
        </div>
      </div>

      {trains.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem', 
          color: '#7f8c8d', 
          fontSize: '1.1rem' 
        }}>
          <Train size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p>No trains found matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default Home;
