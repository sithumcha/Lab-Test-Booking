import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../../hooks/useBooking';
import testApi from '../../api/testApi';
import BookingStepper from '../../components/booking/BookingStepper';
import SlotPicker from '../../components/booking/SlotPicker';
import formatLKR from '../../utils/formatLKR';
import { ArrowRight, ShoppingBag, Landmark, Star, AlertCircle } from 'lucide-react';

const Step1SelectLab = () => {
  const navigate = useNavigate();
  const { selectedTests, chooseLab, selectedLab, chooseSlot, selectedSlot, selectedDate, updateStep } = useBooking();
  const [labOfferings, setLabOfferings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    updateStep(1);
    const fetchMatchingLabs = async () => {
      if (selectedTests.length === 0) return;
      setLoading(true);
      try {
        // Query labs that support the first test in the cart (or match coordinates)
        const primaryTest = selectedTests[0];
        const res = await testApi.getTestDetailsBySlug(primaryTest.slug);
        setLabOfferings(res.data.labs);
      } catch (err) {
        console.error('Failed to load lab options:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatchingLabs();
  }, [selectedTests]);

  const handleNext = () => {
    if (!selectedLab) return;
    if (!selectedSlot || !selectedDate) return;
    navigate('/book/collect');
  };

  if (selectedTests.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
        <h2 style={{ color: 'var(--text-primary)', marginBottom: '12px' }}>Your booking list is empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Please choose a diagnostic test package to continue.</p>
        <Link to="/tests" className="btn btn-primary">Browse Tests Catalog</Link>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <BookingStepper activeStep={1} />

      <div className="grid-3" style={{ alignItems: 'start', marginTop: '30px' }}>
        {/* Selection side */}
        <div style={{ gridColumn: 'span 2' }}>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '20px' }}>Compare Lab Pricing & Reviews</h2>
          
          {loading ? (
            <div style={{ color: 'var(--text-secondary)', padding: '40px 0' }}>Loading available clinics...</div>
          ) : labOfferings.length === 0 ? (
            <div style={{ padding: '20px', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', color: 'var(--text-muted)' }}>
              No clinics listed pricing for this set of tests.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '30px' }}>
              {labOfferings.map((offering) => {
                const isSelected = selectedLab?._id === offering.lab._id;
                
                return (
                  <div
                    key={offering.lab._id}
                    onClick={() => chooseLab(offering.lab)}
                    className="glass-card"
                    style={{
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      padding: '24px',
                      background: isSelected ? 'rgba(59, 130, 246, 0.05)' : 'var(--bg-card)'
                    }}
                  >
                    <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          background: 'rgba(0,0,0,0.02)',
                          padding: '8px',
                          borderRadius: '8px'
                        }}>
                          <Landmark size={20} color="var(--primary)" />
                        </div>
                        <div>
                          <strong style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>{offering.lab.name}</strong>
                          <div className="flex-align-center" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--warning)' }}>
                              <Star size={12} fill="currentColor" />
                              {offering.lab.rating || 'N/A'}
                            </span>
                            <span>({offering.lab.reviewsCount || 0} reviews)</span>
                            <span>•</span>
                            <span>Colombo</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}>
                          {formatLKR(offering.price)}
                        </div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Test subtotal cost</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Time picker */}
          {selectedLab && (
            <div className="glass-card" style={{ padding: '24px' }}>
              <SlotPicker
                labId={selectedLab._id}
                selectedSlot={selectedSlot}
                selectedDate={selectedDate}
                onSelect={(slot, date) => chooseSlot(slot, date)}
              />
            </div>
          )}
        </div>

        {/* Cart panel */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Shopping Cart
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
            {selectedTests.map(t => (
              <div key={t._id} className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <span>{t.name}</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Included</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginBottom: '20px' }}>
            <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-primary)', fontWeight: 700, marginBottom: '8px' }}>
              <span>Clinic:</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {selectedLab ? selectedLab.name.substring(0, 16) + '...' : 'Not Selected'}
              </span>
            </div>
            
            <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-primary)', fontWeight: 700 }}>
              <span>Schedule:</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {selectedSlot ? `${selectedDate} (${selectedSlot.split(' ')[0]})` : 'Not Selected'}
              </span>
            </div>
          </div>

          <button
            onClick={handleNext}
            disabled={!selectedLab || !selectedSlot}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', marginTop: '10px' }}
          >
            <span>Proceed to Details</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step1SelectLab;
