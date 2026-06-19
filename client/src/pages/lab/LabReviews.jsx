import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import useAuth from '../../hooks/useAuth';
import { Star, MessageSquare, Calendar, User as UserIcon } from 'lucide-react';

const LabReviews = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!user?.labId) return;
      try {
        const res = await axiosInstance.get(`/reviews/lab/${user.labId}`);
        setReviews(res.data.data);
      } catch (err) {
        setError('Failed to load reviews.');
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [user]);

  const handleSubmitReply = async (reviewId) => {
    if (!replyText.trim()) return;
    setSubmittingReply(true);
    try {
      const res = await axiosInstance.put(`/reviews/${reviewId}/reply`, { reply: replyText });
      // Update local state
      setReviews(reviews.map(r => r._id === reviewId ? { ...r, labReply: replyText } : r));
      setReplyingTo(null);
      setReplyText('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit reply');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to permanently delete this review? This action cannot be undone.")) return;
    try {
      await axiosInstance.delete(`/reviews/${reviewId}`);
      setReviews(reviews.filter(r => r._id !== reviewId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete review');
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '800px' }}>
      <header className="page-header" style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.4rem', color: 'white', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Star size={32} color="var(--primary)" />
          Manage Lab Reviews
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>View feedback from your patients to improve your services.</p>
      </header>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading reviews...</div>
      ) : error ? (
        <div style={{ color: 'var(--danger)' }}>{error}</div>
      ) : reviews.length === 0 ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
          <MessageSquare size={48} color="var(--text-muted)" style={{ marginBottom: '16px', opacity: 0.5 }} />
          <h3 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '8px' }}>No Reviews Yet</h3>
          <p style={{ color: 'var(--text-secondary)' }}>You don't have any patient reviews at the moment.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {reviews.map(review => (
            <div key={review._id} className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: 'rgba(59, 130, 246, 0.1)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', color: 'var(--primary)'
                  }}>
                    <UserIcon size={20} />
                  </div>
                  <div>
                    <strong style={{ color: 'white', display: 'block' }}>
                      {review.patientId?.name || 'Anonymous Patient'}
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={12} />
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '2px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      fill={star <= review.rating ? 'var(--warning)' : 'transparent'}
                      color={star <= review.rating ? 'var(--warning)' : 'var(--text-muted)'}
                    />
                  ))}
                </div>
              </div>

              {review.comment ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5', margin: 0, padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
                  "{review.comment}"
                </p>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 }}>
                  No comment provided.
                </p>
              )}

              {review.labReply ? (
                <div style={{ marginTop: '16px', padding: '12px 16px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', borderLeft: '3px solid var(--success)' }}>
                  <strong style={{ display: 'block', color: 'var(--success)', fontSize: '0.85rem', marginBottom: '4px' }}>Lab Response:</strong>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>{review.labReply}</p>
                </div>
              ) : (
                <div style={{ marginTop: '16px' }}>
                  {replyingTo === review._id ? (
                    <div className="fade-in">
                      <textarea
                        className="form-input"
                        rows="3"
                        placeholder="Write your public response here..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        style={{ resize: 'vertical', marginBottom: '8px' }}
                      />
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleSubmitReply(review._id)}
                          disabled={submittingReply || !replyText.trim()}
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                        >
                          Submit Reply
                        </button>
                        <button
                          onClick={() => { setReplyingTo(null); setReplyText(''); }}
                          disabled={submittingReply}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => { setReplyingTo(review._id); setReplyText(''); }}
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                      >
                        Reply to Review
                      </button>
                      <button
                        onClick={() => handleDeleteReview(review._id)}
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                        title="Delete Review"
                      >
                        Delete Review
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LabReviews;
