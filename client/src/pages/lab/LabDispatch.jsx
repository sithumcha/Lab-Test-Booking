import React, { useState, useEffect, useRef } from 'react';
import { bookingApi } from '../../api/bookingApi';
import { labApi } from '../../api/labApi';
import axiosInstance from '../../api/axiosInstance';
import { Map, Users, Compass, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const LabDispatch = () => {
  const { user } = useAuth();
  const [agents, setAgents] = useState([]);
  const [activeBookings, setActiveBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Map references
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  // Load Leaflet CDN resources dynamically
  useEffect(() => {
    if (window.L) {
      setLeafletLoaded(true);
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);
  }, []);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.labId) return;
      try {
        // Fetch lab agents
        const agentsRes = await labApi.getAgents(user.labId);
        setAgents(agentsRes.data || []);

        // Fetch bookings
        const bookingsRes = await bookingApi.getLabBookings(user.labId);
        const active = (bookingsRes.data || []).filter(
          b => b.collectionType === 'home' && ['assigned', 'collected'].includes(b.bookingStatus)
        );
        setActiveBookings(active);
      } catch (err) {
        console.error('Failed to load dispatch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Sync markers on map when data loads
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || loading) return;

    const L = window.L;

    // Initialize Map
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        center: [6.9271, 79.8612],
        zoom: 12
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const mapInstance = mapInstanceRef.current;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add agent markers (blue icons)
    agents.forEach(agent => {
      if (!agent.currentLocation || !agent.currentLocation.lat) return;

      const agentIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #3b82f6; color: white; padding: 6px; border-radius: 50%; font-weight: bold; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3); text-align: center; width: 30px; height: 30px;">🛵</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const popupText = `
        <div style="font-family: sans-serif; color: black; min-width: 140px;">
          <strong style="color: #1e293b;">Agent: ${agent.name}</strong>
          <div style="font-size: 0.75rem; color: #64748b; margin-top: 4px;">Status: <span style="font-weight: bold; color: ${agent.status === 'busy' ? '#f59e0b' : '#10b981'};">${agent.status.toUpperCase()}</span></div>
          <div style="font-size: 0.7rem; color: #94a3b8;">Phone: ${agent.phone}</div>
        </div>
      `;

      const marker = L.marker([agent.currentLocation.lat, agent.currentLocation.lng], { icon: agentIcon })
        .addTo(mapInstance)
        .bindPopup(popupText);

      markersRef.current.push(marker);
    });

    // Add active collection pickup locations (red/amber pins)
    activeBookings.forEach(booking => {
      if (!booking.location || !booking.location.lat) return;

      const pinIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #ef4444; color: white; padding: 6px; border-radius: 50%; font-weight: bold; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3); text-align: center; width: 30px; height: 30px;">🏠</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const popupText = `
        <div style="font-family: sans-serif; color: black; min-width: 160px;">
          <strong style="color: #1e293b;">Patient: ${booking.patientName || 'Home Visit'}</strong>
          <div style="font-size: 0.75rem; color: #64748b; margin: 4px 0;">Tests: ${booking.tests.map(t => t.name).join(', ')}</div>
          <div style="font-size: 0.75rem; color: #ef4444; font-weight: bold;">Status: ${booking.bookingStatus.toUpperCase()}</div>
          <div style="font-size: 0.7rem; color: #94a3b8; margin-top: 2px;">City: ${booking.address?.city || 'Colombo'}</div>
        </div>
      `;

      const marker = L.marker([booking.location.lat, booking.location.lng], { icon: pinIcon })
        .addTo(mapInstance)
        .bindPopup(popupText);

      markersRef.current.push(marker);
    });

    // Fit boundaries
    if (markersRef.current.length > 0) {
      const group = L.featureGroup(markersRef.current);
      mapInstance.fitBounds(group.getBounds().pad(0.15));
    }

  }, [leafletLoaded, agents, activeBookings, loading]);

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header style={{ marginBottom: '30px' }}>
        <Link to="/lab/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '14px', fontSize: '0.9rem', fontWeight: 600 }}>
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--text-primary)', margin: 0 }}>Live Collection Agents Dispatch Board</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Monitor active agents, coordinates, and pending home sample pickups.</p>
      </header>

      {/* Analytics Summary */}
      <div className="grid-3" style={{ marginBottom: '30px' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '14px', borderRadius: '12px', color: 'var(--primary)' }}>
            <Users size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>TOTAL STAFF AGENTS</span>
            <strong style={{ fontSize: '1.4rem', color: 'var(--text-primary)' }}>{agents.length} Registered</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '14px', borderRadius: '12px', color: 'var(--success)' }}>
            <Compass size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>ACTIVE PICKUPS</span>
            <strong style={{ fontSize: '1.4rem', color: 'var(--text-primary)' }}>{activeBookings.length} Dispatches</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '14px', borderRadius: '12px', color: 'var(--secondary)' }}>
            <Map size={20} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>GEOFENCE ZONES</span>
            <strong style={{ fontSize: '1.4rem', color: 'var(--text-primary)' }}>2 Zones Coverage</strong>
          </div>
        </div>
      </div>

      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Real dynamic Map container */}
        <div className="glass-card" style={{ gridColumn: 'span 2', padding: '16px', height: '450px', display: 'flex', flexDirection: 'column' }}>
          <div 
            ref={mapRef} 
            style={{ 
              flex: 1, 
              borderRadius: '12px', 
              border: '1px solid var(--border-color)',
              position: 'relative',
              overflow: 'hidden',
              background: 'var(--bg-dark)'
            }}
          >
            {!leafletLoaded && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255, 255, 255, 0.9)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Loading Map Engine...
              </div>
            )}
          </div>
        </div>

        {/* Agents Listing Details */}
        <div className="glass-card" style={{ padding: '24px', maxHeight: '450px', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '16px' }}>On-Duty Agents</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {agents.map(agent => (
              <div key={agent._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{agent.name}</strong>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mob: {agent.phone}</span>
                </div>
                <span className={`badge ${agent.status === 'busy' ? 'badge-pending' : 'badge-success'}`}>
                  {agent.status}
                </span>
              </div>
            ))}
            {agents.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No staff agents registered.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabDispatch;
