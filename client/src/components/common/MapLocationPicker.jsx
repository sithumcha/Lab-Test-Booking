import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Link as LinkIcon, Check } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';

const MapLocationPicker = ({ lat, lng, onChange }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [mapLink, setMapLink] = useState('');
  const [parseSuccess, setParseSuccess] = useState(false);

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

  // Initialize map and handle updates
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current) return;

    const L = window.L;

    // Use current coords or default Colombo center
    const initialLat = parseFloat(lat) || 6.9271;
    const initialLng = parseFloat(lng) || 79.8612;

    if (!mapInstanceRef.current) {
      // Construct Map instance
      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: parseFloat(lat) ? 14 : 8,
        minZoom: 5,
        maxZoom: 18
      });

      // Add Standard Road Map layer (CartoDB Voyager)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
      }).addTo(map);

      // Click to pick coordinate points
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        onChange({ lat: parseFloat(lat.toFixed(4)), lng: parseFloat(lng.toFixed(4)) });
      });

      mapInstanceRef.current = map;
    }

    const mapInstance = mapInstanceRef.current;
    const currentLat = parseFloat(lat) || 6.9271;
    const currentLng = parseFloat(lng) || 79.8612;

    // Initialize or reposition Pin marker
    if (markerRef.current) {
      markerRef.current.setLatLng([currentLat, currentLng]);
    } else {
      const redIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      markerRef.current = L.marker([currentLat, currentLng], { icon: redIcon, draggable: true })
        .addTo(mapInstance)
        .on('dragend', (e) => {
          const position = markerRef.current.getLatLng();
          onChange({ lat: parseFloat(position.lat.toFixed(4)), lng: parseFloat(position.lng.toFixed(4)) });
        });
    }

  }, [leafletLoaded, lat, lng]);

  // Parse Google Maps Link/Coordinates
  const handleLinkPaste = async (e) => {
    const val = e.target.value;
    setMapLink(val);
    setParseSuccess(false);

    if (!val) return;

    let urlToParse = val;

    // Check if it is a shortened link
    if (val.includes('maps.app.goo.gl') || val.includes('maps.goo.gl') || val.includes('goo.gl/maps')) {
      try {
        const response = await axiosInstance.get(`/labs/resolve-map-link?url=${encodeURIComponent(val)}`);
        if (response.data?.success && response.data?.resolvedUrl) {
          urlToParse = response.data.resolvedUrl;
        }
      } catch (err) {
        console.error('Failed to resolve shortened maps URL:', err);
      }
    }

    let targetLat = null;
    let targetLng = null;

    // 1. Try matching '@lat,lng' in path
    const atMatch = urlToParse.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (atMatch) {
      targetLat = parseFloat(atMatch[1]);
      targetLng = parseFloat(atMatch[2]);
    } 
    // 2. Try matching '!3dLat!4dLng' data params (very common in shared maps links)
    else {
      const dataMatch = urlToParse.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
      if (dataMatch) {
        targetLat = parseFloat(dataMatch[1]);
        targetLng = parseFloat(dataMatch[2]);
      }
      // 3. Try matching 'q=lat,lng' query param
      else {
        const qMatch = urlToParse.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (qMatch) {
          targetLat = parseFloat(qMatch[1]);
          targetLng = parseFloat(qMatch[2]);
        } 
        // 4. Try matching '/place/lat,lng' URL path
        else {
          const placeMatch = urlToParse.match(/\/place\/(-?\d+\.\d+),(-?\d+\.\d+)/);
          if (placeMatch) {
            targetLat = parseFloat(placeMatch[1]);
            targetLng = parseFloat(placeMatch[2]);
          } 
          // 5. Try matching direct coordinates string e.g. "6.9068, 79.8781"
          else {
            const directMatch = urlToParse.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
            if (directMatch) {
              targetLat = parseFloat(directMatch[1]);
              targetLng = parseFloat(directMatch[2]);
            }
          }
        }
      }
    }

    // Apply parsed values if matching coordinates found
    if (targetLat !== null && targetLng !== null) {
      onChange({ lat: parseFloat(targetLat.toFixed(4)), lng: parseFloat(targetLng.toFixed(4)) });
      setParseSuccess(true);

      // Pan Leaflet map to the location
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView([targetLat, targetLng], 14);
      }

      // Briefly clear success state styling
      setTimeout(() => {
        setParseSuccess(false);
      }, 3000);
    }
  };

  const handleCityClick = (cityLat, cityLng) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([cityLat, cityLng], 12);
    }
    onChange({ lat: cityLat, lng: cityLng });
  };

  const hotspots = [
    { name: 'Colombo', lat: 6.9271, lng: 79.8612 },
    { name: 'Kandy', lat: 7.2906, lng: 80.6337 },
    { name: 'Galle', lat: 6.0535, lng: 80.2117 },
    { name: 'Jaffna', lat: 9.6615, lng: 80.0088 },
    { name: 'Trincomalee', lat: 8.5873, lng: 81.2152 },
    { name: 'Anuradhapura', lat: 8.3114, lng: 80.4037 }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
      
      {/* Link Paste Input */}
      <div className="form-group" style={{ marginBottom: '8px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <LinkIcon size={14} color="var(--primary)" />
          <span>Paste Google Maps Link / Coordinates</span>
        </label>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Paste Google Maps URL or 'lat, lng' (e.g. 6.9068, 79.8781)"
            value={mapLink}
            onChange={handleLinkPaste}
            style={{
              paddingRight: parseSuccess ? '40px' : '16px',
              border: parseSuccess ? '1px solid var(--success)' : '1px solid var(--border-color)',
              transition: 'all 0.3s ease'
            }}
          />
          {parseSuccess && (
            <div style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center'
            }}>
              <Check size={18} />
            </div>
          )}
        </div>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Pasting a link will automatically parse coordinates, drop a pin, and pan the map view.
        </p>
      </div>

      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        <strong>Or manually pick coordinates:</strong> Click on the map or drag the pin.
      </div>

      <div 
        ref={mapContainerRef}
        style={{
          height: '320px',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          position: 'relative',
          backgroundColor: '#0f111a',
          zIndex: 1,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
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
            fontSize: '0.9rem',
            background: 'rgba(10, 15, 30, 0.9)',
            zIndex: 100
          }}>
            Loading Satellite Map tiles...
          </div>
        )}
      </div>

      {/* City shortcuts */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {hotspots.map((hs) => (
          <button
            key={hs.name}
            type="button"
            className="btn btn-secondary"
            onClick={() => handleCityClick(hs.lat, hs.lng)}
            style={{ padding: '6px 10px', fontSize: '0.7rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            {hs.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MapLocationPicker;
