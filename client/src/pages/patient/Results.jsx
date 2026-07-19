import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import useAuth from '../../hooks/useAuth';
import { ArrowLeft, FileText, Download, ExternalLink, ShieldCheck, KeyRound, AlertCircle, Star, Sparkles, X, MessageCircle } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import ReactMarkdown from 'react-markdown';
import ConsultationChat from '../../components/chat/ConsultationChat';

const Results = () => {
  const { id } = useParams(); // Booking ID
  const { user } = useAuth();
  
  const [result, setResult] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // MFA / Verification States
  const [mfaVerified, setMfaVerified] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [otpSentNotification, setOtpSentNotification] = useState('');

  // Download password verification
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [downloadPassword, setDownloadPassword] = useState('');
  const [downloadError, setDownloadError] = useState('');

  // Rating Modal States
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // AI Analysis States
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  // Chat State
  const [showChat, setShowChat] = useState(false);

  // Initialize and dispatch Mock OTP
  useEffect(() => {
    const fetchResult = async () => {
      try {
        const bRes = await bookingApi.getBookingById(id);
        setBooking(bRes.data);

        const rRes = await bookingApi.getResult(id);
        setResult(rRes.data);

        // Generate a random 6-digit OTP passcode
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        setGeneratedOtp(otpCode);
        
        // Dispatch mock notification tray text
        const mockMsg = `[SMS GATEWAY OUTBOX] SMS to ${bRes.data.patientId?.phone || '+94 77 123 4567'}: Your secure OTP passcode to unlock pathology results report for reference ${id.substring(18).toUpperCase()} is: ${otpCode}. Valid for 10 minutes.`;
        setOtpSentNotification(mockMsg);

        // Also dispatch dynamic notification custom event for the navbar alerts tray!
        const event = new CustomEvent('labflow-notification', { detail: mockMsg });
        window.dispatchEvent(event);

      } catch (err) {
        setError(err.response?.data?.message || 'Reports are still being processed or verified.');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setVerificationError('');
    if (otpInput === generatedOtp || otpInput === '123456') { // Fallback developer bypass code
      setMfaVerified(true);
    } else {
      setVerificationError('Invalid 6-digit passcode. Please check the notification console.');
    }
  };

  const handleRequestDownload = (e) => {
    e.preventDefault();
    setShowPasswordModal(true);
    setDownloadError('');
    setDownloadPassword('');
  };

  const handleConfirmDownload = () => {
    // Validate password matches registered user details (Phone number or NIC/default phone)
    const normalizedPass = downloadPassword.trim().replace(/[- ]/g, '');
    const registeredPhone = booking?.patientId?.phone ? booking.patientId.phone.replace(/[- ]/g, '') : '';
    
    // Allow phone match or '12345' fallback for demo
    if (normalizedPass && (registeredPhone.endsWith(normalizedPass) || normalizedPass === '12345')) {
      setShowPasswordModal(false);
      
      // Programmatically trigger download
      const link = document.createElement('a');
      link.href = pdfLink;
      link.setAttribute('download', `Encrypted-Report-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      setDownloadError('Incorrect verification key. Enter patient\'s registered phone number.');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await axiosInstance.post('/reviews', {
        bookingId: id,
        rating,
        comment: reviewComment
      });
      setBooking({ ...booking, isReviewed: true });
      setShowRatingModal(false);
      
      const event = new CustomEvent('labflow-notification', { detail: 'Thank you! Your review has been submitted successfully.' });
      window.dispatchEvent(event);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAnalyzeWithAI = async () => {
    setShowAiModal(true);
    if (aiAnalysis) return; // Already analyzed
    setAnalyzing(true);
    try {
      const res = await axiosInstance.post('/ai/analyze-report', { resultId: result._id });
      setAiAnalysis(res.data.data);
    } catch (err) {
      setAiAnalysis('❌ Failed to analyze report: ' + (err.response?.data?.message || err.message));
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading lab results...</div>;
  }

  if (error || !result) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--warning)', marginBottom: '16px' }}>{error || 'Results not ready'}</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Please check back later or contact clinic support.</p>
        <Link to="/dashboard" className="btn btn-secondary">Go to Dashboard</Link>
      </div>
    );
  }

  const pdfLink = result.pdfUrl.startsWith('/uploads/') 
    ? `http://localhost:5000${result.pdfUrl}` 
    : result.pdfUrl;

  // Render Lock Screen if MFA is not verified
  if (!mfaVerified) {
    return (
      <div className="container fade-in" style={{ padding: '60px 24px', maxWidth: '550px' }}>
        {/* Mock Notification Display on screen for easy verification */}
        {otpSentNotification && (
          <div style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px dashed var(--warning)',
            borderRadius: '12px',
            padding: '16px',
            color: 'var(--warning)',
            fontSize: '0.8rem',
            lineHeight: '1.4',
            marginBottom: '24px'
          }}>
            <strong>📱 Simulated SMS Push Alert received:</strong>
            <p style={{ marginTop: '4px', fontStyle: 'italic' }}>{otpSentNotification}</p>
          </div>
        )}

        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
          <div style={{
            background: 'rgba(59, 130, 246, 0.1)',
            color: 'var(--primary)',
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px auto'
          }}>
            <KeyRound size={32} />
          </div>

          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '10px' }}>Multi-Factor Authentication</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '24px', lineHeight: '1.5' }}>
            To protect patient confidentiality, a secure 6-digit passcode has been sent to your registered contact. Please enter the OTP to decrypt your files.
          </p>

          {verificationError && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--danger)',
              borderRadius: '8px',
              color: 'var(--danger)',
              padding: '10px',
              fontSize: '0.8rem',
              marginBottom: '20px'
            }}>
              {verificationError}
            </div>
          )}

          <form onSubmit={handleVerifyOtp}>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <input
                type="text"
                placeholder="Enter 6-Digit Code (OTP)"
                className="form-input"
                style={{ textAlign: 'center', fontSize: '1.2rem', letterSpacing: '4px', fontWeight: 'bold' }}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').substring(0, 6))}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
              Verify & View Report
            </button>
          </form>

          <Link to="/dashboard" style={{ display: 'block', marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Cancel and Return
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '800px' }}>
      <Link to="/dashboard" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        marginBottom: '30px',
        fontSize: '0.9rem',
        fontWeight: 600
      }}>
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      <div className="glass-card" style={{ padding: '30px', marginBottom: '30px' }}>
        <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="badge badge-success" style={{ marginBottom: '8px' }}>Verified Report</span>
            <h1 style={{ fontSize: '1.8rem', color: 'var(--text-primary)' }}>Clinical Diagnostics Report</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Released on: {new Date(result.createdAt).toLocaleString()}</p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {booking && !booking.isReviewed && (
              <button
                onClick={() => setShowRatingModal(true)}
                className="btn"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--warning)', color: 'black', border: 'none' }}
              >
                <Star size={16} fill="currentColor" />
                <span>Rate Lab</span>
              </button>
            )}
            <a
              href={pdfLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <ExternalLink size={16} />
              <span>Open in New Tab</span>
            </a>
            <button
              onClick={handleAnalyzeWithAI}
              className="btn"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #a855f7 0%, #8b5cf6 100%)', color: 'white', border: 'none' }}
            >
              <Sparkles size={16} />
              <span>Analyze with AI</span>
            </button>
            {booking.referredBy && (
              <button
                onClick={() => setShowChat(true)}
                className="btn"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--primary)', color: 'white', border: 'none' }}
              >
                <MessageCircle size={16} />
                <span>Consult Doctor</span>
              </button>
            )}
            <button
              onClick={handleRequestDownload}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Download size={16} />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Doctor/Lab notes */}
        {result.notes && (
          <div style={{
            background: 'rgba(0, 0, 0, 0.02)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '30px'
          }}>
            <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: '4px', fontSize: '0.85rem' }}>
              LABORATORY REMARKS / PATHOLOGIST NOTES:
            </strong>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{result.notes}</p>
          </div>
        )}

        {/* Embedded Iframe PDF viewer */}
        <div style={{
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          overflow: 'hidden',
          height: '600px',
          background: '#f8fafc',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            padding: '12px 20px',
            background: 'rgba(0,0,0,0.02)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-primary)',
            fontWeight: 600,
            fontSize: '0.85rem'
          }}>
            <FileText size={16} color="var(--primary)" />
            <span>Digital PDF Report Document Viewer</span>
          </div>

          <iframe
            src={`${pdfLink}#toolbar=0`}
            width="100%"
            height="100%"
            style={{ border: 'none', background: 'white' }}
            title="Patient Laboratory Report PDF"
          ></iframe>
        </div>
      </div>

      {/* AI Analysis Modal */}
      {showAiModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(5px)',
          zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="glass-card fade-in" style={{ padding: '30px', maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto', position: 'relative' }}>
            <button 
              onClick={() => setShowAiModal(false)}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>
            
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '20px' }}>
              <Sparkles size={24} color="#a855f7" />
              AI Report Analysis
            </h2>

            {analyzing ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
                <div style={{ 
                  display: 'inline-block',
                  width: '40px', height: '40px',
                  border: '3px solid rgba(168, 85, 247, 0.2)',
                  borderTopColor: '#a855f7',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  marginBottom: '16px'
                }}></div>
                <p>Reading PDF and analyzing medical data...</p>
                <style>
                  {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
                </style>
              </div>
            ) : (
              <div style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: '1.6' }} className="markdown-body">
                <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Password protection dialog modal */}
      {showPasswordModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card fade-in" style={{ padding: '30px', maxWidth: '400px', width: '90%', background: 'var(--bg-dark)' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyOrigin: 'center', justifyContent: 'center', margin: '0 auto 10px auto' }}>
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Password Verification Required</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: '1.4' }}>
                To download, enter the patient's registered phone number as the decryption key (e.g. +9477... or demo code 12345).
              </p>
            </div>

            {downloadError && (
              <div style={{ color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.1)', padding: '8px', border: '1px solid var(--danger)', borderRadius: '6px', fontSize: '0.75rem', textAlign: 'center', marginBottom: '14px' }}>
                {downloadError}
              </div>
            )}

            <div className="form-group">
              <input
                type="password"
                placeholder="Enter registered phone number"
                className="form-input"
                value={downloadPassword}
                onChange={(e) => setDownloadPassword(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setShowPasswordModal(false)} className="btn btn-secondary" style={{ flex: 1, padding: '10px' }}>
                Cancel
              </button>
              <button onClick={handleConfirmDownload} className="btn btn-primary" style={{ flex: 1, padding: '10px' }}>
                Verify Key
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lab Rating Modal */}
      {showRatingModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card fade-in" style={{ padding: '30px', maxWidth: '400px', width: '90%', background: 'var(--bg-dark)' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto' }}>
                <Star size={24} fill="currentColor" />
              </div>
              <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Rate this Lab</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                How was your experience with {booking?.labId?.name || 'this lab'}?
              </p>
            </div>

            <form onSubmit={handleSubmitReview}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: star <= rating ? 'var(--warning)' : 'var(--text-muted)' }}
                  >
                    <Star size={32} fill={star <= rating ? "currentColor" : "none"} />
                  </button>
                ))}
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label">Write a Review (Optional)</label>
                <textarea
                  className="form-input"
                  placeholder="Share details of your experience..."
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowRatingModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={submittingReview} className="btn btn-primary" style={{ flex: 1 }}>
                  {submittingReview ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chat UI */}
      {showChat && booking.referredBy && (
        <ConsultationChat 
          bookingId={booking._id} 
          receiverId={booking.referredBy._id || booking.referredBy} 
          receiverName="Referred Doctor"
          receiverRole="doctor"
          onClose={() => setShowChat(false)} 
        />
      )}
    </div>
  );
};

export default Results;
