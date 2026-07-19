import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { Activity, User, Calendar, FileText, CheckCircle2, ClipboardList, Users, Clock, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import ConsultationChat from '../../components/chat/ConsultationChat';

const DoctorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeChatBooking, setActiveChatBooking] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axiosInstance.get('/doctors/dashboard');
        setData(res.data.data);
      } catch (error) {
        toast.error('Failed to load doctor dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleViewPDF = (fileUrl) => {
    const url = fileUrl.startsWith('http') ? fileUrl : `http://localhost:5000${fileUrl}`;
    window.open(url, '_blank');
  };

  if (loading) return (
    <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
      <div style={{ display: 'inline-block', padding: '20px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', animation: 'pulse 2s infinite' }}>
        <Activity size={48} color="var(--primary)" />
      </div>
      <h2 style={{ marginTop: '20px', color: 'var(--text-primary)' }}>Loading Dashboard...</h2>
    </div>
  );
  
  if (!data) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Error loading data</div>;

  const { doctor, bookings } = data;

  const totalPatients = bookings.length;
  const pendingResults = bookings.filter(b => !b.resultId).length;
  const readyResults = bookings.filter(b => b.resultId).length;

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      
      {/* Header Info */}
      <div className="glass-card" style={{ 
        padding: '30px', 
        marginBottom: '30px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '24px',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%)',
        borderLeft: '4px solid var(--primary)'
      }}>
        <div style={{ 
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', 
          padding: '20px', 
          borderRadius: '50%', 
          color: 'white',
          boxShadow: '0 8px 20px rgba(59,130,246,0.3)'
        }}>
          <User size={40} />
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '8px', fontWeight: 800 }}>Dr. {doctor.name}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 500 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Activity size={16} color="var(--primary)"/> {doctor.specialization}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 size={16} color="var(--success)"/> SLMC: {doctor.slmcNumber}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>🏥 {doctor.hospital}</span>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid-3" style={{ marginBottom: '40px' }}>
        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '12px' }}>
            <Users size={28} color="var(--primary)" />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '4px', fontWeight: 600 }}>Total Referred</p>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', margin: 0 }}>{totalPatients}</h3>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '12px' }}>
            <ClipboardList size={28} color="var(--success)" />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '4px', fontWeight: 600 }}>Results Ready</p>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', margin: 0 }}>{readyResults}</h3>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '16px', borderRadius: '12px' }}>
            <Clock size={28} color="var(--warning)" />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '4px', fontWeight: 600 }}>Pending Processing</p>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', margin: 0 }}>{pendingResults}</h3>
          </div>
        </div>
      </div>

      <div className="flex-between" style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.4rem', color: 'var(--text-primary)' }}>Patient Referrals & Results</h2>
      </div>

      {bookings.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <FileText size={56} style={{ margin: '0 auto 20px auto', opacity: 0.3 }} />
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>No patients have referred you yet</h3>
          <p>When a patient selects you during booking, their results will appear here automatically.</p>
        </div>
      ) : (
        <div className="grid-3">
          {bookings.map(booking => (
            <div key={booking._id} className="glass-card" style={{ 
              padding: '24px', 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {booking.resultId ? (
                <div style={{ position: 'absolute', top: '12px', right: '-30px', background: 'var(--success)', color: 'white', fontSize: '0.7rem', fontWeight: 'bold', padding: '4px 30px', transform: 'rotate(45deg)' }}>
                  READY
                </div>
              ) : null}

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '1.2rem' }}>{booking.patientName || booking.patientId?.name}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={12}/> 
                    {new Date(booking.appointmentDate).toLocaleDateString()}
                  </span>
                </div>
                
                <div style={{ marginBottom: '24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ background: 'rgba(0,0,0,0.05)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>Clinic: {booking.labId?.name}</span>
                  </div>
                  <div>
                    <strong style={{ display: 'block', marginBottom: '4px', color: 'var(--text-primary)' }}>Ordered Tests:</strong>
                    {booking.tests.map(t => (
                      <div key={t._id} style={{ display: 'inline-block', background: 'var(--bg-dark)', padding: '4px 10px', borderRadius: '16px', fontSize: '0.8rem', marginRight: '6px', marginBottom: '6px', border: '1px solid var(--border-color)' }}>
                        {t.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {booking.resultId && booking.resultId.pdfUrl ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button 
                    className="btn" 
                    style={{ width: '100%', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', border: '1px solid var(--success)', fontWeight: 600 }}
                    onClick={() => handleViewPDF(booking.resultId.pdfUrl)}
                  >
                    <FileText size={18} /> View Digital Report
                  </button>
                  <button 
                    className="btn" 
                    style={{ width: '100%', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 600 }}
                    onClick={() => setActiveChatBooking(booking)}
                  >
                    <MessageCircle size={18} /> Message Patient
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ background: 'rgba(245, 158, 11, 0.05)', border: '1px dashed var(--warning)', padding: '10px', textAlign: 'center', borderRadius: '8px', color: 'var(--warning)', fontSize: '0.85rem', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Clock size={16} /> Analysis Pending at Lab
                  </div>
                  <button 
                    className="btn" 
                    style={{ width: '100%', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 600 }}
                    onClick={() => setActiveChatBooking(booking)}
                  >
                    <MessageCircle size={18} /> Message Patient
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Chat UI for Doctor */}
      {activeChatBooking && (
        <ConsultationChat 
          bookingId={activeChatBooking._id} 
          receiverId={activeChatBooking.patientId._id} 
          receiverName={activeChatBooking.patientName || activeChatBooking.patientId.name}
          receiverRole="patient"
          onClose={() => setActiveChatBooking(null)} 
        />
      )}
    </div>
  );
};

export default DoctorDashboard;
