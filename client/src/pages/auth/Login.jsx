import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Mail, Phone, Lock, Sparkles, Key, CheckCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login, register, verifyOtp, googleLogin, otpSent, tempPhone, error, clearError, isAuthenticated, user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('patient'); // 'patient' or 'partner'
  
  // Traditional Credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Phone OTP
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [receivedOtp, setReceivedOtp] = useState(''); // Simulated OTP container
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'lab') navigate('/lab/dashboard');
      else if (user.role === 'doctor') navigate('/doctor/dashboard');
      else navigate('/dashboard');
    }
  }, [isAuthenticated, user]);

  const handlePartnerLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    clearError();
    try {
      await login(email, password);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    clearError();
    try {
      // Patients must supply a name on first OTP register request
      const formattedName = name || 'Patient User';
      const res = await register(formattedName, phone, '');
      
      // Store mock OTP returned in dev response to show it on UI
      if (res.otp) {
        setReceivedOtp(res.otp);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    clearError();
    try {
      await verifyOtp(tempPhone, otp);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    clearError();
    try {
      // Mock Google Profile details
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
        maxWidth: '450px',
        padding: '36px'
      }}>
        {/* Toggle Access Tabs */}
        <div style={{
          display: 'flex',
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '8px',
          padding: '4px',
          marginBottom: '30px'
        }}>
          <button
            onClick={() => { setActiveTab('patient'); clearError(); }}
            style={{
              flex: 1,
              background: activeTab === 'patient' ? 'var(--primary)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              padding: '10px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              transition: 'all 0.2s'
            }}
          >
            Patient Portal
          </button>
          <button
            onClick={() => { setActiveTab('partner'); clearError(); }}
            style={{
              flex: 1,
              background: activeTab === 'partner' ? 'var(--primary)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              padding: '10px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              transition: 'all 0.2s'
            }}
          >
            Staff Login
          </button>
        </div>

        <h2 style={{ fontSize: '1.6rem', color: 'white', marginBottom: '8px', textAlign: 'center' }}>
          {activeTab === 'patient' ? 'Welcome to LabFlow' : 'Diagnostic Staff Access'}
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px', textAlign: 'center' }}>
          {activeTab === 'patient' ? 'Access your medical tests and reports securely.' : 'Enter your email credentials to login to management console.'}
        </p>

        {error && (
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
            {error}
          </div>
        )}

        {/* Tab 1: Patient OTP Access */}
        {activeTab === 'patient' && (
          <div>
            {!otpSent ? (
              <form onSubmit={handleRequestOtp}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Chaminda Silva"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number (Mobile)</label>
                  <input
                    type="tel"
                    required
                    className="form-input"
                    placeholder="e.g. 0771234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                >
                  <Phone size={16} />
                  <span>{submitting ? 'Sending OTP...' : 'Send SMS Verification Code'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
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
                  <label>Enter 6-Digit OTP Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    className="form-input"
                    placeholder="e.g. 123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    style={{ textAlign: 'center', letterSpacing: '0.3em', fontSize: '1.25rem' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                >
                  <Key size={16} />
                  <span>{submitting ? 'Verifying OTP...' : 'Verify OTP & Login'}</span>
                </button>
              </form>
            )}

            {/* Google OAuth Divider */}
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
              onClick={handleGoogleLogin}
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            >
              <Sparkles size={16} color="var(--secondary)" />
              Continue with Google Account
            </button>
          </div>
        )}

        {/* Tab 2: traditional Email/Password login */}
        {activeTab === 'partner' && (
          <form onSubmit={handlePartnerLogin}>
            <div className="form-group">
              <label>Work Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  className="form-input"
                  placeholder="contact@lankahospitals.lk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Security Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  required
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '10px' }}
            >
              <span>{submitting ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            </button>

            <div style={{
              marginTop: '20px',
              padding: '12px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px dashed var(--border-color)',
              borderRadius: '8px',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)'
            }}>
              <strong>Quick Test Credentials:</strong>
              <br />
              • Lab partner: contact@lankahospitals.lk / lanka123
              <br />
              • Admin platform: admin@labflow.lk / admin123
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
