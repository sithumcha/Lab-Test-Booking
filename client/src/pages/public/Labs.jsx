import React, { useState, useEffect, useRef } from 'react';
import { labApi } from '../../api/labApi';
import LabCard from '../../components/lab/LabCard';
import { Map, MapPin, Search } from 'lucide-react';

const Labs = () => {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Location search state
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');

  // Leaflet references
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  // Load Leaflet CDN resources dynamically
  useEffect(() => {
    if (window.L) {
      setLeafletLoaded(true);
      return;
    }

    // Inject Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    // Inject Leaflet JS script
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.async = true;
    script.onload = () => {
      setLeafletLoaded(true);
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    const fetchLabs = async () => {
      setLoading(true);
      try {
        const res = await labApi.getLabs(lat, lng);
        setLabs(res.data);
      } catch (err) {
        console.error('Failed to load labs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLabs();
  }, [lat, lng]);

  const handleUseMyCoordinates = () => {
    setLat('6.9068');
    setLng('79.8781');
  };

  const handleResetLocation = () => {
    setLat('');
    setLng('');
  };

  const filteredLabs = labs.filter(lab => 
    lab.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    lab.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Update Leaflet markers on filteredLabs changes
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current) return;

    const L = window.L;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [6.9271, 79.8612],
        zoom: 11,
        minZoom: 5,
        maxZoom: 18
      });

      // Add Standard Road Map layer (CartoDB Voyager)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const mapInstance = mapInstanceRef.current;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add markers for filtered labs
    filteredLabs.forEach(lab => {
      if (!lab.location?.coordinates) return;
      const lngCoord = lab.location.coordinates[0];
      const latCoord = lab.location.coordinates[1];

      const blueIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      const popupContent = `
        <div style="color: black; font-family: sans-serif; padding: 4px; min-width: 160px;">
          <strong style="font-size: 0.95rem; color: #1e293b; display: block; margin-bottom: 2px;">${lab.name}</strong>
          <p style="margin: 4px 0 6px; font-size: 0.75rem; color: #64748b; line-height: 1.3;">${lab.address}</p>
          <div style="display: flex; align-items: center; gap: 4px; font-size: 0.75rem; color: #f59e0b; font-weight: bold; margin-bottom: 8px;">
            ★ ${lab.rating || 'N/A'} (${lab.reviewsCount || 0} reviews)
          </div>
          <a href="/tests?lab=${lab._id}" style="
            display: block;
            background: #3b82f6;
            color: white;
            text-decoration: none;
            padding: 6px 10px;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 600;
            text-align: center;
          ">View Profile & Tests</a>
        </div>
      `;

      const marker = L.marker([latCoord, lngCoord], { icon: blueIcon })
        .addTo(mapInstance)
        .bindPopup(popupContent);

      markersRef.current.push(marker);
    });

    // Auto-fit map boundaries to wrap all markers
    if (markersRef.current.length > 0) {
      const group = L.featureGroup(markersRef.current);
      mapInstance.fitBounds(group.getBounds().pad(0.1));
    }

  }, [leafletLoaded, filteredLabs]);

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header className="page-header" style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}>Diagnostics Lab Directory</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Find approved clinics, browse services, and configure appointments.</p>
      </header>

      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Search controls and cards list */}
        <div style={{ gridColumn: 'span 2' }}>
          <div className="glass-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
              <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-input"
                placeholder="Search labs by name or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '48px' }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handleUseMyCoordinates}
                className="btn btn-secondary"
                style={{ fontSize: '0.85rem' }}
              >
                <MapPin size={14} />
                Near Me
              </button>

              {(lat || lng) && (
                <button
                  type="button"
                  onClick={handleResetLocation}
                  className="btn btn-danger"
                  style={{ fontSize: '0.85rem', padding: '10px' }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>Loading lab profiles...</div>
          ) : filteredLabs.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              color: 'var(--text-secondary)'
            }}>
              No laboratories found. Try relaxing your filters.
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px'
            }}>
              {filteredLabs.map(lab => (
                <LabCard key={lab._id} lab={lab} />
              ))}
            </div>
          )}
        </div>

        {/* Real Leaflet Map sidebar */}
        <div className="glass-card" style={{ padding: '20px', height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Map size={16} color="var(--primary)" />
            Interactive Lab Map
          </h3>
          
          <div 
            ref={mapContainerRef}
            style={{
              flex: 1,
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              position: 'relative',
              overflow: 'hidden',
              backgroundColor: 'var(--bg-dark)',
              zIndex: 1
            }}
          >
            {!leafletLoaded && (
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                background: 'rgba(255, 255, 255, 0.95)',
                zIndex: 100
              }}>
                Loading Map View...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Labs;
