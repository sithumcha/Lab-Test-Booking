import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import useSocket from '../../hooks/useSocket';
import { ArrowLeft, MapPin, Truck, Phone, CheckCircle2 } from 'lucide-react';

const TrackAgent = () => {
  const { bookingId } = useParams();
  const { trackAgent, untrackAgent, isConnected } = useSocket();

  const [booking, setBooking] = useState(null);
  const [agentLocation, setAgentLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const res = await bookingApi.getBookingById(bookingId);
        setBooking(res.data);
        
        // Start listening to WebSocket location broadcasts
        trackAgent(bookingId, (data) => {
          console.log('[TRACKING SOCKET] Location update received:', data);
          setAgentLocation(data);
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to initialize live agent tracking.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();

    return () => {
      untrackAgent();
    };
  }, [bookingId]);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Connecting to tracking server...</div>;
  }

  if (error || !booking) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '16px' }}>{error || 'Tracking details not found'}</h2>
        <Link to="/dashboard" className="btn btn-secondary">Go to Dashboard</Link>
      </div>
    );
  }

  const agentName = agentLocation?.agentName || booking.agentId?.name || 'Collection Staff';
  const agentPhone = agentLocation?.agentPhone || booking.agentId?.phone || 'N/A';
  
  // Current coordinates
  const agentLat = agentLocation?.lat || booking.agentId?.currentLocation?.lat || 6.9068;
  const agentLng = agentLocation?.lng || booking.agentId?.currentLocation?.lng || 79.8781;
  
  const targetLat = booking.location?.lat || 6.9271;
  const targetLng = booking.location?.lng || 79.8612;

  // Compute mock positioning percentages on our grid box ( Colombo area lat 6.84 - 6.96, lng 79.82 - 79.92 )
  const getPositionStyles = (plat, plng) => {
    const latMin = 6.84;
    const latMax = 6.96;
    const lngMin = 79.82;
    const lngMax = 79.92;

    const top = 100 - ((plat - latMin) / (latMax - latMin)) * 100;
    const left = ((plng - lngMin) / (lngMax - lngMin)) * 100;

    return {
      top: `${Math.max(10, Math.min(90, top))}%`,
      left: `${Math.max(10, Math.min(90, left))}%`
    };
  };

  const agentPosition = getPositionStyles(agentLat, agentLng);
  const patientPosition = getPositionStyles(targetLat, targetLng);

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '800px' }}>
      <Link to="/dashboard" style={{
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
        Back to Dashboard
      </Link>

      <div className="glass-card" style={{ padding: '30px' }}>
        <header style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '24px' }}>
          <span className="badge badge-info" style={{ marginBottom: '8px' }}>
            {isConnected ? '📡 Connected Live' : 'Connecting to Server...'}
          </span>
          <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Live Collection Agent Tracking</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Booking reference: <span style={{ fontFamily: 'monospace' }}>{booking._id.toUpperCase()}</span>
          </p>
        </header>

        {/* Agent Profile Details */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '30px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              padding: '16px',
              borderRadius: '50%',
              color: 'var(--primary)'
            }}>
              <Truck size={24} />
            </div>
            <div>
              <strong style={{ display: 'block', color: 'white', fontSize: '1.1rem' }}>{agentName}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Medical Sample Collection Officer</span>
            </div>
          </div>

          <a href={`tel:${agentPhone}`} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Phone size={14} />
            <span>Call Agent ({agentPhone})</span>
          </a>
        </div>

        {/* Real-time coordinates dashboard map grid */}
        <div style={{
          background: '#f1f5f9',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          height: '350px',
          position: 'relative',
          overflow: 'hidden',
          marginBottom: '20px'
        }}>
          {/* Map Grid Pattern */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px)',
            backgroundSize: '16px 16px'
          }}></div>

          {/* Colombo Map Simulation lines */}
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'rgba(0,0,0,0.06)' }}></div>
          <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '1px', background: 'rgba(0,0,0,0.06)' }}></div>

          {/* Patient Address Marker */}
          <div style={{
            position: 'absolute',
            ...patientPosition,
            transform: 'translate(-50%, -100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 1
          }}>
            <MapPin size={24} color="var(--primary)" fill="var(--primary)" style={{ filter: 'drop-shadow(0 0 5px var(--primary))' }} />
            <span className="text-white" style={{
              fontSize: '0.65rem',
              background: 'rgba(59, 130, 246, 0.95)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              padding: '2px 8px',
              borderRadius: '4px',
              marginTop: '4px',
              whiteSpace: 'nowrap'
            }}>
              Your Address
            </span>
          </div>

          {/* Collection Agent Marker */}
          <div style={{
            position: 'absolute',
            ...agentPosition,
            transform: 'translate(-50%, -100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 2,
            transition: 'top 3s linear, left 3s linear' // Smooth coordinate movement transition
          }}>
            <Truck size={24} color="var(--success)" fill="var(--success)" style={{ filter: 'drop-shadow(0 0 8px var(--success))' }} />
            <span className="text-white" style={{
              fontSize: '0.65rem',
              background: 'rgba(16, 185, 129, 0.95)',
              border: '1px solid var(--success)',
              padding: '2px 8px',
              borderRadius: '4px',
              marginTop: '4px',
              whiteSpace: 'nowrap',
              fontWeight: 700
            }}>
              Agent Sunil
            </span>
          </div>
        </div>

        {/* Live Coordinate feeds */}
        <div className="flex-between" style={{
          display: 'flex',
          justifyContent: 'space-between',
          background: 'rgba(255,255,255,0.02)',
          padding: '12px 16px',
          borderRadius: '8px',
          border: '1px solid var(--border-color)',
          fontSize: '0.8rem',
          color: 'var(--text-secondary)'
        }}>
          <span>Agent Location: <strong>{agentLat.toFixed(5)}, {agentLng.toFixed(5)}</strong></span>
          <span>Status: <strong style={{ color: 'var(--success)' }}>{booking.bookingStatus.toUpperCase()}</strong></span>
        </div>
      </div>
    </div>
  );
};

export default TrackAgent;
