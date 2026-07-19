import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import BookingStepper from '../../components/booking/BookingStepper';
import PayhereButton from '../../components/booking/PayhereButton';
import formatLKR from '../../utils/formatLKR';
import { CheckCircle2, ShieldCheck, Landmark, Trash2, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const Step3Checkout = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingId = searchParams.get('bookingId');

  const [booking, setBooking] = useState(null);
  const [checkoutParams, setCheckoutParams] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('online');

  // Card State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const handleCardNumberChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length >= 3) {
      val = val.slice(0, 2) + '/' + val.slice(2, 4);
    }
    setCardExpiry(val);
  };

  useEffect(() => {
    const fetchBookingAndPaymentParams = async () => {
      if (!bookingId) {
        setError('Booking ID parameter is missing');
        setLoading(false);
        return;
      }

      try {
        // 1. Fetch booking details
        const bRes = await bookingApi.getBookingById(bookingId);
        setBooking(bRes.data);

        // 2. Fetch checkout parameters
        const payRes = await bookingApi.initiatePayment(bookingId);
        setCheckoutParams(payRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to initialize payment gateway.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingAndPaymentParams();
  }, [bookingId]);

  const handleRemoveTest = async (testId) => {
    try {
      setLoading(true);
      const res = await bookingApi.removeTestFromBooking(bookingId, testId);
      if (res.deletedBooking) {
        toast.success("Booking cancelled because all tests were removed.");
        navigate('/');
        return;
      }
      
      // Re-fetch booking and payment params to update hash
      const bRes = await bookingApi.getBookingById(bookingId);
      setBooking(bRes.data);
      const payRes = await bookingApi.initiatePayment(bookingId);
      setCheckoutParams(payRes.data);
      toast.success("Test removed successfully");
    } catch (err) {
      toast.error("Failed to remove test: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSimulationSuccess = () => {
    navigate(`/book/confirm?bookingId=${bookingId}&status=success`);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Preparing checkout transaction...</div>;
  }

  if (error || !booking) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '16px' }}>{error || 'Checkout invalid'}</h2>
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <BookingStepper activeStep={3} />

      <div className="grid-3" style={{ alignItems: 'start', marginTop: '30px' }}>
        {/* Bill Breakdown */}
        <div style={{ gridColumn: 'span 2' }}>
          <div className="glass-card" style={{ padding: '30px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={20} color="var(--success)" />
              Booking & Billing Invoice Summary
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Selected Diagnostic Tests:</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{booking.tests.length} Packages</span>
              </div>

              {booking.tests.map(t => (
                <div key={t._id} className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)', paddingLeft: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>• {t.name}</span>
                    {booking.paymentStatus !== 'paid' && (
                      <button 
                        onClick={() => handleRemoveTest(t._id)}
                        style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '2px', display: 'flex' }}
                        title="Remove Test"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <span style={{ color: 'var(--text-primary)' }}>{formatLKR(t.price)}</span>
                </div>
              ))}

              <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', paddingTop: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Sample Dispatch Type:</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  {booking.collectionType === 'home' ? 'Home Sample Collection' : 'Walk-In clinic visit'}
                </span>
              </div>

              {booking.collectionType === 'home' && (
                <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <span>Geofence Area dispatch fee:</span>
                  <span style={{ color: 'var(--text-primary)' }}>
                    {/* Lanka Hospitals Central Zone fee is 450, Asiri is 400. We compute subtotal and subtract */}
                    {formatLKR(booking.totalAmount - booking.tests.reduce((sum, t) => sum + t.price, 0))}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-between" style={{
              display: 'flex',
              justifyContent: 'space-between',
              background: 'rgba(0, 0, 0, 0.02)',
              borderRadius: '8px',
              padding: '16px',
              border: '1px solid var(--border-color)'
            }}>
              <span style={{ fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 700 }}>Total Billing Amount (LKR):</span>
              <span style={{ fontSize: '1.6rem', color: 'var(--primary)', fontWeight: 800 }}>
                {formatLKR(booking.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment actions */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Landmark size={18} color="var(--primary)" />
            Payment Option
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: 1.5 }}>
            Choose how you'd like to pay for your booking.
          </p>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
            <button 
              onClick={() => setPaymentMethod('online')}
              style={{
                flex: 1, padding: '16px', borderRadius: '8px',
                border: paymentMethod === 'online' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                background: paymentMethod === 'online' ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
                cursor: 'pointer', color: 'var(--text-primary)', textAlign: 'center'
              }}
            >
              <strong style={{ display: 'block' }}>Pay Online</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>via PayHere</span>
            </button>
            <button 
              onClick={() => setPaymentMethod('lab')}
              style={{
                flex: 1, padding: '16px', borderRadius: '8px',
                border: paymentMethod === 'lab' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                background: paymentMethod === 'lab' ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
                cursor: 'pointer', color: 'var(--text-primary)', textAlign: 'center'
              }}
            >
              <strong style={{ display: 'block' }}>Pay Later</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>At Lab / On Collection</span>
            </button>
          </div>

          {paymentMethod === 'online' && (
            <div style={{ marginBottom: '24px' }}>
              {/* Card Visualization */}
              <div style={{ 
                background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                borderRadius: '16px',
                padding: '24px',
                color: 'white',
                marginBottom: '20px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 10px 25px rgba(59, 130, 246, 0.4)'
              }}>
                <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '150px', height: '150px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}></div>
                <div style={{ position: 'absolute', bottom: '-40px', left: '-20px', width: '100px', height: '100px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}></div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px', position: 'relative', zIndex: 1 }}>
                  <div style={{ width: '50px', height: '35px', background: 'linear-gradient(135deg, #eab308 0%, #fef08a 100%)', borderRadius: '6px' }}></div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, fontStyle: 'italic', letterSpacing: '1px' }}>VISA</div>
                </div>

                <div style={{ fontSize: '1.4rem', letterSpacing: '3px', marginBottom: '20px', position: 'relative', zIndex: 1, fontFamily: 'monospace' }}>
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', position: 'relative', zIndex: 1, textTransform: 'uppercase' }}>
                  <div>
                    <div style={{ opacity: 0.7, fontSize: '0.65rem', marginBottom: '4px' }}>Card Holder</div>
                    <div style={{ fontWeight: 600 }}>{cardName || 'YOUR NAME'}</div>
                  </div>
                  <div>
                    <div style={{ opacity: 0.7, fontSize: '0.65rem', marginBottom: '4px' }}>Expires</div>
                    <div style={{ fontWeight: 600 }}>{cardExpiry || 'MM/YY'}</div>
                  </div>
                </div>
              </div>

              {/* Input Form Fields */}
              <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Name on Card</label>
                  <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 14px' }}>
                    <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value.toUpperCase())} placeholder="e.g. CHAMINDA SILVA" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none', fontSize: '0.95rem' }} />
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Card Number</label>
                  <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 14px' }}>
                    <input type="text" value={cardNumber} onChange={handleCardNumberChange} maxLength={19} placeholder="0000 0000 0000 0000" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none', fontSize: '0.95rem', letterSpacing: '1px' }} />
                    <CreditCard size={18} color="var(--text-muted)" />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Expiry Date</label>
                    <input type="text" value={cardExpiry} onChange={handleExpiryChange} maxLength={5} placeholder="MM/YY" style={{ width: '100%', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 14px', color: 'var(--text-primary)', outline: 'none', fontSize: '0.95rem', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>CVV</label>
                    <input type="text" value={cardCvv} onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))} maxLength={4} placeholder="123" style={{ width: '100%', background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 14px', color: 'var(--text-primary)', outline: 'none', fontSize: '0.95rem', boxSizing: 'border-box' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {paymentMethod === 'online' && checkoutParams && (
            <PayhereButton
              checkoutParams={checkoutParams}
              onSimulationSuccess={handleSimulationSuccess}
            />
          )}

          {paymentMethod === 'lab' && (
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '16px' }}
              onClick={() => navigate(`/book/confirm?bookingId=${bookingId}`)}
            >
              <CheckCircle2 size={18} />
              Confirm Booking (Pay Later)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Step3Checkout;
