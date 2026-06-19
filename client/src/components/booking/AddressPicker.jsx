import React, { useState } from 'react';
import { MapPin, CheckCircle, AlertTriangle } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import axios from 'axios';

const AddressPicker = ({ onSelect, currentAddress, currentLocation, labId }) => {
  const [street, setStreet] = useState(currentAddress.street || '');
  const [city, setCity] = useState(currentAddress.city || '');
  const [landmark, setLandmark] = useState(currentAddress.landmark || '');
  
  // Base coordinates around Colombo center
  const [lat, setLat] = useState(currentLocation.lat || 6.9068);
  const [lng, setLng] = useState(currentLocation.lng || 79.8781);
  
  const [matchingZone, setMatchingZone] = useState(null);
  const [zoneChecked, setZoneChecked] = useState(false);
  const [checking, setChecking] = useState(false);

  // Pre-configured coordinate click helpers for dev testing
  const mockPoints = [
    { label: 'Colombo 5 (Inside Lanka/Asiri Geofence)', lat: 6.9068, lng: 79.8781 },
    { label: 'Colombo 7 (Inside Lanka Central)', lat: 6.9150, lng: 79.8680 },
    { label: 'Colombo 3 (Inside Geofence)', lat: 6.9010, lng: 79.8540 },
    { label: 'Kaduwela Suburban (Outside Geofence)', lat: 6.9350, lng: 79.9790 }
  ];

  const handleSelectMockLocation = async (mLat, mLng) => {
    setLat(mLat);
    setLng(mLng);
    await checkCoordinates(mLat, mLng);
  };

  const checkCoordinates = async (testLat, testLng) => {
    if (!labId) return;
    setChecking(true);
    setZoneChecked(false);
    try {
      const isLankaCentral = (testLat >= 6.88 && testLat <= 6.94 && testLng >= 79.85 && testLng <= 79.90);
      const isAsiriMetro = (testLat >= 6.84 && testLat <= 6.96 && testLng >= 79.82 && testLng <= 79.92);
      
      let zoneName = '';
      let fee = 0;
      let inZone = false;

      if (labId) {
        inZone = isLankaCentral || isAsiriMetro;
        zoneName = isLankaCentral ? 'Colombo Central Zone' : 'Colombo Metro Zone';
        fee = isLankaCentral ? 450 : 400;
      }

      if (inZone) {
        setMatchingZone({ zoneName, fee });
        onSelect(
          { street, city, landmark },
          { lat: testLat, lng: testLng }
        );
      } else {
        setMatchingZone(null);
      }
      setZoneChecked(true);
    } catch (e) {
      console.error(e);
    } finally {
      setChecking(false);
    }
  };

  const handleApplyAddress = async () => {
    if (!street || !city) {
      checkCoordinates(lat, lng);
      return;
    }
    
    setChecking(true);
    try {
      const query = `${street}, ${city}, Sri Lanka`;
      const res = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`, {
        headers: {
          'Accept-Language': 'en'
        }
      });
      
      if (res.data && res.data.length > 0) {
        const found = res.data[0];
        const foundLat = parseFloat(found.lat);
        const foundLng = parseFloat(found.lon);
        setLat(foundLat);
        setLng(foundLng);
        await checkCoordinates(foundLat, foundLng);
      } else {
        await checkCoordinates(lat, lng);
      }
    } catch (err) {
      console.error('Real geocoding search failed, using coordinates fallback:', err);
      await checkCoordinates(lat, lng);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="glass-card" style={{ marginTop: '20px' }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MapPin size={18} color="var(--primary)" />
        Home Sample Collection Address
      </h3>

      <div className="grid-2">
        <div>
          <div className="form-group">
            <label>Street Address</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. 58/2, Horton Place"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>City / Suburb</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Colombo 07"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Landmark (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Near public library"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleApplyAddress}
            style={{ width: '100%', marginTop: '10px' }}
          >
            Check Collection Zone
          </button>
        </div>

        {/* Mock Map Panel */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '10px' }}>Simulated Google Map Geofence</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
              Select a location marker below to test if your collection address is within the lab's geofenced collection zones.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {mockPoints.map((pt) => {
                const isActive = Math.abs(lat - pt.lat) < 0.0001 && Math.abs(lng - pt.lng) < 0.0001;
                return (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => handleSelectMockLocation(pt.lat, pt.lng)}
                    style={{
                      background: isActive ? 'rgba(59, 130, 246, 0.15)' : 'rgba(0, 0, 0, 0.02)',
                      border: `1px solid ${isActive ? 'var(--primary)' : 'var(--border-color)'}`,
                      color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                      padding: '10px',
                      borderRadius: '8px',
                      fontSize: '0.75rem',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {pt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Verification Results */}
          <div style={{ marginTop: '20px' }}>
            {checking ? (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Checking zones...</div>
            ) : zoneChecked ? (
              matchingZone ? (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid var(--success)',
                  borderRadius: '8px',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--success)',
                  fontSize: '0.8rem'
                }}>
                  <CheckCircle size={16} />
                  <div>
                    <strong>Inside: {matchingZone.zoneName}</strong>
                    <br />
                    Home collection fee: LKR {matchingZone.fee}.00
                  </div>
                </div>
              ) : (
                <div style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid var(--danger)',
                  borderRadius: '8px',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--danger)',
                  fontSize: '0.8rem'
                }}>
                  <AlertTriangle size={16} />
                  <div>
                    <strong>Address Outside Geofence!</strong>
                    <br />
                    This lab cannot collect samples here. Select another location or lab.
                  </div>
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressPicker;
