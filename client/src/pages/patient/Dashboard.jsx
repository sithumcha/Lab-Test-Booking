import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import useAuth from '../../hooks/useAuth';
import BookingTable from '../../components/dashboard/BookingTable';
import HealthChart from '../../components/dashboard/HealthChart';
import { useThemeLanguage } from '../../components/common/ThemeLanguageContext';
import { translations } from '../../utils/translations';
import { FileText, Navigation, Calendar, UserPlus, MessageSquare } from 'lucide-react';
import LiveChatBox from '../../components/common/LiveChatBox';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const { language } = useThemeLanguage();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [conversations, setConversations] = useState([]);
  const [chatPartner, setChatPartner] = useState(null);

  useEffect(() => {
    if (activeTab === 'messages') {
      const fetchConvos = async () => {
        try {
          const res = await axiosInstance.get('/chat/conversations');
          setConversations(res.data.data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchConvos();
    }
  }, [activeTab]);

  useEffect(() => {
    const fetchMyBookings = async () => {
      try {
        const res = await bookingApi.getMyBookings();
        setBookings(res.data);
      } catch (err) {
        console.error('Failed to load patient bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyBookings();
  }, []);

  const t = translations[language]?.dashboard || translations.en.dashboard;

  // Filter bookings by selected profile member context
  const filteredBookings = bookings.filter(b => {
    if (selectedMember === 'all') return true;
    if (selectedMember === 'self') return !b.familyMemberId;
    return b.familyMemberId?.toString() === selectedMember;
  });

  const completedBookings = filteredBookings.filter(b => b.bookingStatus === 'completed');

  const handleDeleteBooking = async (id) => {
    try {
      await bookingApi.deleteBooking(id);
      setBookings(prev => prev.filter(b => b._id !== id));
      toast.success('Booking deleted successfully');
    } catch (err) {
      toast.error('Failed to delete booking: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleChat = (labId, labName) => {
    setChatPartner({ id: labId, name: labName });
    setActiveTab('messages');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const pendingBookings = filteredBookings.filter(b => b.bookingStatus !== 'completed' && b.bookingStatus !== 'cancelled');
  
  // Extract result objects containing metrics
  const resultsData = completedBookings.map(b => b.resultId).filter(Boolean);

  const displayConversations = [...conversations];
  if (chatPartner && !displayConversations.some(c => c._id === chatPartner.id)) {
    displayConversations.unshift({
      _id: chatPartner.id,
      userDetails: { name: chatPartner.name },
      lastMessage: { text: 'New conversation...', createdAt: new Date().toISOString() }
    });
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header className="page-header" style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1 style={{ fontSize: '2.4rem', color: 'var(--text-primary)' }}>{t.title}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{t.sub}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/profile" className="btn btn-secondary">
            <UserPlus size={16} />
            <span>{t.btnManageFamily}</span>
          </Link>
          <Link to="/tests" className="btn btn-primary">
            <Calendar size={16} />
            <span>{t.btnNewTest}</span>
          </Link>
        </div>
      </header>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        background: 'rgba(0,0,0,0.2)',
        borderRadius: '8px',
        padding: '4px',
        marginBottom: '30px',
        gap: '4px'
      }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            flex: '1 1 auto',
            background: activeTab === 'overview' ? 'var(--primary)' : 'transparent',
            border: 'none',
            borderRadius: '6px',
            color: 'white',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.85rem'
          }}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('messages')}
          style={{
            flex: '1 1 auto',
            background: activeTab === 'messages' ? 'var(--primary)' : 'transparent',
            border: 'none',
            borderRadius: '6px',
            color: 'white',
            padding: '10px 16px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.85rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <MessageSquare size={16} />
            <span>Messages</span>
          </div>
        </button>
      </div>

      {activeTab === 'messages' && (
        <div className="glass-card" style={{ display: 'flex', height: '600px', overflow: 'hidden', padding: 0 }}>
          {/* Sidebar */}
          <div style={{ width: '320px', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', background: 'var(--bg-dark)' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
              <h2 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', margin: 0 }}>Conversations</h2>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
              {displayConversations.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', padding: '20px', textAlign: 'center' }}>No active conversations. Book a lab to start chatting!</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {displayConversations.map(c => {
                    const isSelected = chatPartner?.id === c._id;
                    return (
                      <div 
                        key={c._id}
                        onClick={() => setChatPartner({ id: c._id, name: c.userDetails.name })}
                        style={{
                          background: isSelected ? 'var(--primary-light)' : 'transparent',
                          padding: '16px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          border: isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                          transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                        onMouseOut={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                      >
                        <div>
                          <strong style={{ color: isSelected ? 'var(--primary)' : 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>{c.userDetails.name}</strong>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            {c.lastMessage.text.substring(0, 25)}{c.lastMessage.text.length > 25 ? '...' : ''}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {new Date(c.lastMessage.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Start new chat from recent bookings */}
              <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '10px' }}>Start new chat</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {[...new Map(completedBookings.map(b => [b.labId?._id, b.labId])).values()].filter(Boolean).map(lab => (
                    <button
                      key={lab._id}
                      onClick={() => setChatPartner({ id: lab.userId || lab._id, name: lab.name })}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                    >
                      {lab.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Chat Pane */}
          <div style={{ flex: 1, background: 'var(--bg-card)', display: 'flex', flexDirection: 'column' }}>
            {chatPartner ? (
              <LiveChatBox 
                currentUserId={user.id}
                partnerId={chatPartner.id}
                partnerName={chatPartner.name}
              />
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-muted)' }}>
                <MessageSquare size={48} style={{ marginBottom: '16px', opacity: 0.2 }} />
                <h3>Your Messages</h3>
                <p>Select a conversation to start messaging.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <>
          {/* Profile Filters Dropdown */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px', gap: '10px', alignItems: 'center' }}>
        <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{t.viewLogsFor}</label>
        <select
          className="form-input"
          value={selectedMember}
          onChange={(e) => setSelectedMember(e.target.value)}
          style={{ width: '220px', padding: '8px 12px', background: 'var(--bg-card)' }}
        >
          <option value="all">All Members Log</option>
          <option value="self">{user?.name} (Self)</option>
          {user?.familyMembers?.map(m => (
            <option key={m._id} value={m._id}>{m.name} ({m.relation})</option>
          ))}
        </select>
      </div>

      {/* Overview Cards */}
      <div className="grid-3" style={{ marginBottom: '40px' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--primary)' }}>
            <Calendar size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>{t.pendingBookings}</span>
            <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{pendingBookings.length} Orders</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--success)' }}>
            <FileText size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>{t.completedReports}</span>
            <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{completedBookings.length} PDFs</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--secondary)' }}>
            🏥
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>{t.familyMembers}</span>
            <strong style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{user?.familyMembers?.length || 0} Registered</strong>
          </div>
        </div>
      </div>

      {/* Dynamic tracking panel if an agent is active */}
      {filteredBookings.some(b => b.bookingStatus === 'assigned') && (
        <div className="glass-card" style={{
          background: 'rgba(59, 130, 246, 0.08)',
          border: '1px solid var(--primary)',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', marginBottom: '4px' }}>📍 {t.agentDispatched}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t.agentDispatchedSub}</p>
          </div>
          <Link
            to={`/track/${filteredBookings.find(b => b.bookingStatus === 'assigned')._id}`}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Navigation size={14} />
            <span>{t.btnTrack}</span>
          </Link>
        </div>
      )}

      {/* Interactive Health Analytics SVG Tracker */}
      <div style={{ marginBottom: '40px' }}>
        <HealthChart results={resultsData} />
      </div>

      {/* Bookings lists */}
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '20px' }}>{t.historyTitle}</h2>
        {loading ? (
          <div style={{ color: 'var(--text-secondary)' }}>Loading history...</div>
        ) : (
          <BookingTable bookings={filteredBookings} onDelete={handleDeleteBooking} onChat={handleChat} />
        )}
      </div>

      {/* Completed Results PDFs card list */}
      {completedBookings.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-primary)', marginBottom: '20px' }}>{t.downloadsTitle}</h2>
          <div className="grid-3">
            {completedBookings.map((b) => (
              <div key={b._id} className="glass-card" style={{ padding: '20px' }}>
                <span className="badge badge-success" style={{ marginBottom: '12px' }}>{t.reportsReleased}</span>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', marginBottom: '8px' }}>
                  {b.tests.map(t => t.name).join(', ')}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Patient: <strong style={{ color: 'var(--text-primary)' }}>{b.patientName || user.name}</strong>
                  <br />
                  Lab: {b.labId?.name}
                  <br />
                  Uploaded: {new Date(b.updatedAt).toLocaleDateString()}
                </p>

                <Link
                  to={`/results/${b._id}`}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '10px', fontSize: '0.85rem' }}
                >
                  <FileText size={14} />
                  <span>{t.downloadPdf}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
      </>)}
    </div>
  );
};

export default Dashboard;
