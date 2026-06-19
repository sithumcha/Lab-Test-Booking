import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { validatePhone, validateEmail } from '../../utils/validators';
import { User, Phone, Mail, Key, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const { register, verifyOtp, googleLogin, otpSent, tempPhone, error, clearError, isAuthenticated, user } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState(''); // Dev mock OTP display

  useEffect(() => {
    clearError();
    setValidationError('');
    if (isAuthenticated && user) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, user]);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    clearError();

    if (!name.trim()) {
      setValidationError('Full name is required.');
      return;
    }

    if (!validatePhone(phone)) {
      setValidationError('Please enter a valid mobile number (e.g. 0771234567).');
      return;
    }

    if (email && !validateEmail(email)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register(name, phone, email);
      if (res.otp) {
        setReceivedOtp(res.otp);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    clearError();

    if (otp.length !== 6) {
      setValidationError('Please enter the 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp(tempPhone, otp);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignup = async () => {
    setSubmitting(true);
    clearError();
    try {
      await googleLogin('chaminda@gmail.com', 'Chaminda Silva');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container flex-align-center fade-in" style={{
      justifyContent: 'center',
      minHeight: '80vh',
      padding: '40px 0'
    }}>
      <div className="glass-card" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '40px'
      }}>
        <h2 style={{ fontSize: '1.75rem', color: 'white', marginBottom: '8px', textAlign: 'center' }}>
          Create Patient Account
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '28px', textAlign: 'center' }}>
          Sign up to compare test prices and book home sample collections.
        </p>

        {(validationError || error) && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--danger)',
            borderRadius: '8px',
            color: 'var(--danger)',
            padding: '12px',
            marginBottom: '20px',
            fontSize: '0.85rem',
            textAlign: 'center'
          }}>
            {validationError || error}
          </div>
        )}

        {!otpSent ? (
          <form onSubmit={handleRegisterSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Chaminda Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Mobile Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="tel"
                  required
                  className="form-input"
                  placeholder="e.g. 0771234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address (Optional)</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className="form-input"
                  placeholder="e.g. name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '10px' }}
            >
              <span>{submitting ? 'Sending OTP...' : 'Register Account'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtpSubmit}>
            {receivedOtp && (
              <div style={{
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid var(--warning)',
                borderRadius: '8px',
                color: 'var(--warning)',
                padding: '12px',
                marginBottom: '20px',
                fontSize: '0.8rem',
                textAlign: 'center'
              }}>
                <strong>Simulated OTP Sent: {receivedOtp}</strong>
                <br />
                (Type this code in the input below to test verification)
              </div>
            )}

            <div className="form-group">
              <label>Enter 6-Digit OTP Verification Code</label>
              <div style={{ position: 'relative' }}>
                <Key size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  required
                  maxLength={6}
                  className="form-input"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  style={{ paddingLeft: '48px', textAlign: 'center', letterSpacing: '0.2em', fontSize: '1.1rem' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '10px' }}
            >
              <span>{submitting ? 'Verifying OTP...' : 'Verify & Continue'}</span>
            </button>
          </form>
        )}

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          margin: '24px 0',
          color: 'var(--text-muted)',
          fontSize: '0.8rem'
        }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
          <span style={{ padding: '0 10px' }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
        </div>

        <button
          onClick={handleGoogleSignup}
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '20px' }}
        >
          <Sparkles size={16} color="var(--secondary)" />
          Sign up with Google Account
        </button>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
