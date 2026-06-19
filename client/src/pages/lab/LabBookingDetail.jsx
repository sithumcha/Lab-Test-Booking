import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { labApi } from '../../api/labApi';
import formatLKR from '../../utils/formatLKR';
import { formatDate } from '../../utils/dateHelpers';
import { ArrowLeft, User, Phone, MapPin, Truck, Check } from 'lucide-react';

const LabBookingDetail = () => {
  const { id } = useParams(); // Booking ID
  const navigate = useNavigate();
  
  const [booking, setBooking] = useState(null);
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        // Fetch booking
        const bRes = await bookingApi.getBookingById(id);
        setBooking(bRes.data);

        // Fetch agents
        if (bRes.data.labId) {
          const aRes = await labApi.getAgents(bRes.data.labId._id);
          setAgents(aRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleAssignAgent = async (e) => {
    e.preventDefault();
    if (!selectedAgentId) return;

    setSubmitting(true);
    setMsg('');
    try {
      const res = await bookingApi.updateBookingStatus(id, {
        bookingStatus: 'assigned',
        agentId: selectedAgentId
      });
      setBooking(res.data);
      setMsg('Collection agent dispatched successfully. Patient notified.');

      // Dispatch simulated outbox push notification
      const agentDetails = agents.find(a => a._id === selectedAgentId);
      const mockMsg = `[WHATSAPP GATEWAY OUTBOX] Msg to patient: Sample collection officer ${agentDetails ? agentDetails.name : 'Amal'} has been dispatched for order ${id.substring(18).toUpperCase()}. Track live coordinates at: http://localhost:5173/track/${id}`;
      const event = new CustomEvent('labflow-notification', { detail: mockMsg });
      window.dispatchEvent(event);

    } catch (err) {
      setMsg('Failed to assign agent.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setSubmitting(true);
    setMsg('');
    try {
      const res = await bookingApi.updateBookingStatus(id, {
        bookingStatus: newStatus
      });
      setBooking(res.data);
      setMsg(`Booking status changed to ${newStatus}.`);
    } catch (err) {
      setMsg('Failed to change status.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading booking details...</div>;
  }

  if (!booking) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Booking not found.</div>;
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '800px' }}>
      <Link to="/lab/bookings" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        marginBottom: '30px',
        fontSize: '0.9rem',
        fontWeight: 600
      }}>
        <ArrowLeft size={16} />
        Back to Bookings
      </Link>

      {msg && (
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid var(--primary)',
          borderRadius: '8px',
          color: 'var(--primary)',
          padding: '12px',
          marginBottom: '20px',
          fontSize: '0.85rem'
        }}>
          {msg}
        </div>
      )}

      <div className="glass-card" style={{ padding: '30px', marginBottom: '30px' }}>
        <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '16px' }}>
          Booking Details: {booking._id.toUpperCase()}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '0.85rem', marginBottom: '24px' }}>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>PATIENT NAME</span>
            <strong style={{ color: 'white' }}>{booking.patientId?.name}</strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>PHONE NUMBER</span>
            <strong style={{ color: 'white' }}>{booking.patientId?.phone || 'N/A'}</strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>SCHEDULE TIME</span>
            <strong style={{ color: 'white' }}>{formatDate(booking.appointmentDate)} at {booking.timeSlot}</strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>DISPATCH PREFERENCE</span>
            <strong style={{ color: 'white' }}>
              {booking.collectionType === 'home' ? 'Home Sample Collection' : 'Walk-In'}
            </strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>BILL TOTAL</span>
            <strong style={{ color: 'white' }}>{formatLKR(booking.totalAmount)}</strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>PAYMENT STATUS</span>
            <strong style={{ color: booking.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)' }}>
              {booking.paymentStatus.toUpperCase()}
            </strong>
          </div>
        </div>

        {booking.collectionType === 'home' && booking.address && (
          <div style={{
            background: 'rgba(0,0,0,0.1)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '16px',
            fontSize: '0.85rem',
            marginBottom: '24px'
          }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>DELIVERY ADDRESS</span>
            <strong style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={14} color="var(--primary)" />
              {booking.address.street}, {booking.address.city}
            </strong>
          </div>
        )}

        {/* Change status actions */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {booking.bookingStatus === 'pending' && (
            <button
              onClick={() => handleStatusChange('approved')}
              disabled={submitting}
              className="btn btn-primary"
            >
              Approve Booking
            </button>
          )}

          {booking.bookingStatus === 'approved' && booking.collectionType === 'walk-in' && (
            <button
              onClick={() => handleStatusChange('collected')}
              disabled={submitting}
              className="btn btn-primary"
            >
              Mark Sample Collected (Walk-In)
            </button>
          )}

          {booking.bookingStatus === 'collected' && (
            <button
              onClick={() => handleStatusChange('processing')}
              disabled={submitting}
              className="btn btn-secondary"
            >
              Move to Processing
            </button>
          )}

          {(booking.bookingStatus === 'processing' || booking.bookingStatus === 'collected') && (
            <Link
              to={`/lab/results?bookingId=${booking._id}`}
              className="btn btn-primary"
            >
              Upload PDF Reports
            </Link>
          )}

          {booking.bookingStatus !== 'completed' && booking.bookingStatus !== 'cancelled' && (
            <button
              onClick={() => handleStatusChange('cancelled')}
              disabled={submitting}
              className="btn btn-danger"
              style={{ marginLeft: 'auto' }}
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Dispatch Agent details card */}
      {booking.collectionType === 'home' && booking.bookingStatus === 'approved' && (
        <div className="glass-card" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Truck size={18} color="var(--primary)" />
            Dispatch Sample Collection Agent
          </h3>

          <form onSubmit={handleAssignAgent} style={{ display: 'flex', gap: '12px' }}>
            <select
              className="form-input"
              value={selectedAgentId}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              style={{ flex: 1, background: 'rgba(15, 20, 36, 0.9)' }}
              required
            >
              <option value="">-- Select Active Officer --</option>
              {agents.map(a => (
                <option key={a._id} value={a._id}>
                  {a.name} ({a.phone}) - {a.status}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={submitting || !selectedAgentId}
              className="btn btn-primary"
            >
              Dispatch Agent
            </button>
          </form>
        </div>
      )}

      {/* Dispatched agent profile details */}
      {booking.bookingStatus === 'assigned' && booking.agentId && (
        <div className="glass-card" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'white', marginBottom: '16px' }}>Collection Officer Dispatched</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '50%', color: 'var(--success)' }}>
              <Truck size={20} />
            </div>
            <div>
              <strong style={{ display: 'block', color: 'white' }}>{booking.agentId.name}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Phone: {booking.agentId.phone} • Status: {booking.bookingStatus.toUpperCase()}
              </span>
            </div>
            <button
              onClick={() => handleStatusChange('collected')}
              disabled={submitting}
              className="btn btn-primary"
              style={{ marginLeft: 'auto' }}
            >
              Confirm Sample Collected
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabBookingDetail;
