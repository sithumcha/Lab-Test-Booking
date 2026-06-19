import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import formatLKR from '../../utils/formatLKR';
import { formatDate } from '../../utils/dateHelpers';
import { CheckCircle, MapPin, Calendar, Receipt, Navigation, LayoutDashboard, Printer } from 'lucide-react';

const ConfirmBooking = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingId = searchParams.get('bookingId');
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId) {
        setError('Booking reference is missing');
        setLoading(false);
        return;
      }
      try {
        const res = await bookingApi.getBookingById(bookingId);
        setBooking(res.data);

        // Dispatch simulated confirmation outbox text
        const mockMsg = `[SMS GATEWAY OUTBOX] SMS to patient: Your clinical lab tests order at ${res.data.labId?.name || 'LabFlow Partner'} has been registered. Dispatch: ${res.data.collectionType === 'home' ? 'Home Sample Collection' : 'Clinic Walk-In'}. Order Ref: ${bookingId.substring(18).toUpperCase()}`;
        const event = new CustomEvent('labflow-notification', { detail: mockMsg });
        window.dispatchEvent(event);

      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load booking information');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '20px' }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid rgba(59, 130, 246, 0.2)',
          borderTopColor: 'var(--primary)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <h3 style={{ color: 'var(--text-secondary)' }}>Generating your bill...</h3>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '16px' }}>{error || 'Booking receipt not found'}</h2>
        <Link to="/dashboard" className="btn btn-secondary">Go to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ 
      padding: '40px 24px', 
      maxWidth: '800px', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: 'calc(100vh - 160px)' 
    }}>
      <div className="glass-card" style={{ 
        padding: '40px', 
        textAlign: 'center', 
        position: 'relative', 
        width: '100%',
        margin: '0 auto' 
      }}>
        
        {/* Celebration Tick */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--success)',
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px auto',
          boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)'
        }}>
          <CheckCircle size={40} />
        </div>

        <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '8px' }}>Booking Confirmed!</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '30px' }}>
          Thank you for choosing LabFlow. Your payment has been processed and order is registered.
        </p>

        {/* Invoice Grid Details */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '24px',
          textAlign: 'left',
          marginBottom: '30px'
        }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Receipt size={16} color="var(--primary)" />
            Order Reference: {booking._id.toString().substring(18).toUpperCase()}
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.85rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block' }}>CLINIC LAB PARTNER</span>
              <strong style={{ color: 'var(--text-primary)' }}>{booking.labId?.name}</strong>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block' }}>SCHEDULE DATE & TIME</span>
              <strong style={{ color: 'var(--text-primary)' }}>{formatDate(booking.appointmentDate)} at {booking.timeSlot}</strong>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block' }}>DISPATCH TYPE</span>
              <strong style={{ color: 'var(--text-primary)' }}>
                {booking.collectionType === 'home' ? 'Home Sample Collection' : 'Clinic Walk-In Visit'}
              </strong>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block' }}>PAYMENT STATUS</span>
              <strong style={{ color: 'var(--success)' }}>
                {booking.paymentStatus.toUpperCase()} ({booking.paymentDetails?.paymentMethod || 'Online'})
              </strong>
            </div>
          </div>

          {booking.collectionType === 'home' && booking.address && (
            <div style={{ marginTop: '16px', fontSize: '0.85rem', borderTop: '1px dashed var(--border-color)', paddingTop: '16px' }}>
              <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>COLLECTION ADDRESS</span>
              <strong style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={14} color="var(--primary)" />
                {booking.address.street}, {booking.address.city} (Landmark: {booking.address.landmark || 'None'})
              </strong>
            </div>
          )}

          {/* Test items */}
          <div style={{ marginTop: '20px', borderTop: '1px dashed var(--border-color)', paddingTop: '16px' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>TEST BILL SUMMARY</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {booking.tests.map(t => (
                <div key={t._id} className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <span>{t.name}</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{formatLKR(t.price)}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <strong style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>Total Paid Amount:</strong>
            <strong style={{ color: 'var(--primary)', fontSize: '1.25rem' }}>{formatLKR(booking.totalAmount)}</strong>
          </div>
        </div>

        {/* Action button triggers */}
        <div className="no-print" style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => window.print()} className="btn btn-secondary" style={{ padding: '12px 24px' }}>
            <Printer size={16} />
            <span>Print Bill</span>
          </button>
          
          <Link to="/dashboard" className="btn btn-secondary" style={{ padding: '12px 24px' }}>
            <LayoutDashboard size={16} />
            <span>Go to Dashboard</span>
          </Link>
          
          {booking.collectionType === 'home' && (
            <Link
              to={`/track/${booking._id}`}
              className="btn btn-primary"
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))'
              }}
            >
              <Navigation size={16} />
              <span>Track Collection Agent</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfirmBooking;
