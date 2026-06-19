import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import BookingStepper from '../../components/booking/BookingStepper';
import PayhereButton from '../../components/booking/PayhereButton';
import formatLKR from '../../utils/formatLKR';
import { CheckCircle2, ShieldCheck, Landmark, Trash2 } from 'lucide-react';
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
