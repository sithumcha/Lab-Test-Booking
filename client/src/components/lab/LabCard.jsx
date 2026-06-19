import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Clock } from 'lucide-react';

const LabCard = ({ lab }) => {
  return (
    <div className="glass-card fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {lab.banner && (
        <img
          src={lab.banner.startsWith('http') ? lab.banner : `http://localhost:5000${lab.banner}`}
          alt={lab.name}
          style={{
            width: '100%',
            height: '140px',
            objectFit: 'cover',
            borderRadius: '12px',
            marginBottom: '16px'
          }}
        />
      )}

      <div style={{ flex: '1 0 auto' }}>
        <div className="flex-align-center" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          {lab.logo && (
            <img
              src={lab.logo.startsWith('http') ? lab.logo : `http://localhost:5000${lab.logo}`}
              alt="Logo"
              style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }}
            />
          )}
          <h3 style={{ fontSize: '1.15rem', color: 'white' }}>{lab.name}</h3>
        </div>

        {/* Rating */}
        <div className="flex-align-center" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', color: 'var(--warning)' }}>
          <Star size={14} fill="currentColor" />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>{lab.rating || 'N/A'}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({lab.reviewsCount || 0} reviews)</span>
        </div>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={14} style={{ flexShrink: 0 }} />
          {lab.address}
        </p>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Clock size={14} />
          Hours: {lab.workingHours?.open} - {lab.workingHours?.close}
        </p>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <Link
          to={`/tests?lab=${lab._id}`}
          className="btn btn-secondary"
          style={{ width: '100%', padding: '10px' }}
        >
          View Profile & Tests
        </Link>
      </div>
    </div>
  );
};

export default LabCard;
