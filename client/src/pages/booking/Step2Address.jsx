import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../../hooks/useBooking';
import BookingStepper from '../../components/booking/BookingStepper';
import AddressPicker from '../../components/booking/AddressPicker';
import { ArrowLeft, ArrowRight, Stethoscope } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import axiosInstance from '../../api/axiosInstance';

const Step2Address = () => {
  const navigate = useNavigate();
  const {
    selectedLab,
    selectedTests,
    collectionType,
    updateCollectionType,
    address,
    location,
    updateCollectionAddress,
    referredDoctor,
    updateReferredDoctor,
    submitBooking,
    updateStep,
    loading
  } = useBooking();

  const { user } = useAuth();
  const [bookingFor, setBookingFor] = useState('self');
  const [doctors, setDoctors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    updateStep(2);
    if (!selectedLab || selectedTests.length === 0) {
      navigate('/tests');
    }

    const fetchDoctors = async () => {
      try {
        const res = await axiosInstance.get('/doctors/list');
        setDoctors(res.data.data);
      } catch (err) {
        console.error('Failed to fetch doctors', err);
      }
    };
    fetchDoctors();
  }, [selectedLab, selectedTests]);

  const handleSubmit = async () => {
    setError('');
    
    if (collectionType === 'home') {
      if (!address.street || !address.city) {
        setError('Please enter a valid home collection street and city address.');
        return;
      }
      if (!location || !location.lat || !location.lng) {
        setError('Please pick a geofenced coordinate point on the map to calculate service fees.');
        return;
      }
    }

    const extraParams = {};
    if (bookingFor !== 'self') {
      const member = user?.familyMembers?.find(m => m._id === bookingFor);
      if (member) {
        extraParams.familyMemberId = member._id;
        extraParams.patientName = member.name;
      }
    }

    setSubmitting(true);
    try {
      const booking = await submitBooking(extraParams);
      console.log('[BOOKING STEP 2] Booking created successfully:', booking._id);
      navigate(`/book/pay?bookingId=${booking._id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit booking request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <BookingStepper activeStep={2} />

      <div className="grid-3" style={{ alignItems: 'start', marginTop: '30px' }}>
        <div style={{ gridColumn: 'span 2' }}>
          {/* Family Member Selection Card */}
          <div className="glass-card" style={{ marginBottom: '24px', padding: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Who is this diagnostic test order for?
            </label>
            <select
              className="form-input"
              value={bookingFor}
              onChange={(e) => setBookingFor(e.target.value)}
              style={{ width: '100%', background: 'rgba(0,0,0,0.02)' }}
            >
              <option value="self">Myself ({user?.name})</option>
              {user?.familyMembers?.map(m => (
                <option key={m._id} value={m._id}>{m.name} ({m.relation})</option>
              ))}
            </select>
          </div>

          <div className="glass-card" style={{ marginBottom: '24px', padding: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <Stethoscope size={16} color="var(--primary)" /> Referring Doctor (Optional)
            </label>
            <select
              className="form-input"
              value={referredDoctor || ''}
              onChange={(e) => updateReferredDoctor(e.target.value || null)}
              style={{ width: '100%', background: 'rgba(0,0,0,0.02)' }}
            >
              <option value="">No Referral / Self</option>
              {doctors.map(doc => (
                <option key={doc._id} value={doc._id}>Dr. {doc.name} - {doc.specialization} ({doc.hospital})</option>
              ))}
            </select>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>Select a doctor if you want them to automatically receive your digital PDF results.</p>
          </div>

          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '20px' }}>Select Collection Preference</h2>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--danger)',
              borderRadius: '8px',
              color: 'var(--danger)',
              padding: '12px',
              marginBottom: '20px',
              fontSize: '0.85rem'
            }}>
              {error}
            </div>
          )}

          {/* Toggle buttons */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
            <button
              onClick={() => updateCollectionType('walk-in')}
              style={{
                flex: 1,
                background: collectionType === 'walk-in' ? 'rgba(59,130,246,0.1)' : 'var(--bg-card)',
                border: `2px solid ${collectionType === 'walk-in' ? 'var(--primary)' : 'var(--border-color)'}`,
                borderRadius: '12px',
                padding: '24px',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                transition: 'all 0.2s'
              }}
            >
              <div style={{
                background: 'rgba(0,0,0,0.03)',
                padding: '12px',
                borderRadius: '50%',
                color: collectionType === 'walk-in' ? 'var(--primary)' : 'var(--text-secondary)'
              }}>
                🏥
              </div>
              <div>
                <div style={{ display: 'block', fontWeight: 700, fontSize: '1.05rem', marginBottom: '4px', color: collectionType === 'walk-in' ? 'var(--primary)' : 'var(--text-primary)' }}>Clinic Walk-In</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Visit the laboratory in-person at your chosen time slot. No extra fees.</div>
              </div>
            </button>

            <button
              onClick={() => updateCollectionType('home')}
              style={{
                flex: 1,
                background: collectionType === 'home' ? 'rgba(59,130,246,0.1)' : 'var(--bg-card)',
                border: `2px solid ${collectionType === 'home' ? 'var(--primary)' : 'var(--border-color)'}`,
                borderRadius: '12px',
                padding: '24px',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                transition: 'all 0.2s'
              }}
            >
              <div style={{
                background: 'rgba(0,0,0,0.03)',
                padding: '12px',
                borderRadius: '50%',
                color: collectionType === 'home' ? 'var(--primary)' : 'var(--text-secondary)'
              }}>
                🏠
              </div>
              <div>
                <div style={{ display: 'block', fontWeight: 700, fontSize: '1.05rem', marginBottom: '4px', color: collectionType === 'home' ? 'var(--primary)' : 'var(--text-primary)' }}>Home Sample Collection</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>A certified collection staff agent will visit your home address to draw blood samples.</div>
              </div>
            </button>
          </div>

          {/* Render geofenced Address Picker if home selected */}
          {collectionType === 'home' && selectedLab && (
            <AddressPicker
              labId={selectedLab._id}
              currentAddress={address}
              currentLocation={location}
              onSelect={(addr, loc) => updateCollectionAddress(addr, loc)}
            />
          )}
        </div>

        {/* Action Panel */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '16px' }}>Summary</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Clinic Partner:</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedLab?.name}</span>
            </div>

            <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Collection Type:</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {collectionType === 'home' ? 'Home Visit' : 'Walk-In'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => navigate(-1)}
              className="btn btn-secondary"
              style={{ flex: 1, padding: '12px' }}
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn btn-primary"
              style={{ flex: 2, padding: '12px' }}
            >
              <span>{submitting ? 'Submitting...' : 'Confirm Details'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step2Address;
