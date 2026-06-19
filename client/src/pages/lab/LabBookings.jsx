import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import useAuth from '../../hooks/useAuth';
import BookingTable from '../../components/dashboard/BookingTable';

const LabBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user?.labId) return;
      setLoading(true);
      try {
        const res = await bookingApi.getLabBookings(user.labId, filterStatus);
        setBookings(res.data);
      } catch (err) {
        console.error('Failed to load lab bookings list:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [user, filterStatus]);

  const statuses = [
    { value: '', label: 'All Bookings' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'assigned', label: 'Assigned' },
    { value: 'collected', label: 'Sample Collected' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <Link to="/lab/dashboard" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        marginBottom: '20px',
        fontSize: '0.9rem',
        fontWeight: 600
      }}>
        <span style={{ fontSize: '1.2rem' }}>←</span> Back to Dashboard
      </Link>

      <header className="page-header" style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.4rem', color: 'white' }}>Manage Clinic Orders</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Browse bookings, assign collection agents, and upload report PDFs.</p>
      </header>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '10px',
        marginBottom: '24px'
      }}>
        {statuses.map(st => (
          <button
            key={st.value}
            onClick={() => setFilterStatus(st.value)}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: `1px solid ${filterStatus === st.value ? 'var(--primary)' : 'var(--border-color)'}`,
              background: filterStatus === st.value ? 'var(--primary)' : 'var(--bg-card)',
              color: filterStatus === st.value ? 'white' : 'var(--text-primary)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              whiteSpace: 'nowrap'
            }}
          >
            {st.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading clinic bookings...</div>
      ) : (
        <BookingTable bookings={bookings} isLab={true} />
      )}
    </div>
  );
};

export default LabBookings;
