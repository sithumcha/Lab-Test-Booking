import React from 'react';
import { Star } from 'lucide-react';

const ReviewCard = ({ review }) => {
  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.02)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '12px'
    }}>
      <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <strong style={{ fontSize: '0.9rem', color: 'white' }}>
          {review.patientId ? review.patientId.name : 'Verified Patient'}
        </strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--warning)' }}>
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={12}
              fill={i < review.rating ? 'currentColor' : 'none'}
              color={i < review.rating ? 'var(--warning)' : 'var(--text-muted)'}
            />
          ))}
        </div>
      </div>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        {review.comment || 'No comment provided.'}
      </p>
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
        {new Date(review.createdAt).toLocaleDateString()}
      </span>
    </div>
  );
};

export default ReviewCard;
