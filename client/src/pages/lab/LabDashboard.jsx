import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import useAuth from '../../hooks/useAuth';
import { labApi } from '../../api/labApi';
import { LogOut, Calendar, Clock, DollarSign, Activity, AlertCircle, CheckCircle2, TrendingUp, User as UserIcon, MessageSquare, Star } from 'lucide-react';
import BookingTable from '../../components/dashboard/BookingTable';
import LiveChatBox from '../../components/common/LiveChatBox';
import axiosInstance from '../../api/axiosInstance';
import formatLKR from '../../utils/formatLKR';

const LabDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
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
    const fetchLabBookings = async () => {
      if (!user?.labId) return;
      try {
        const res = await bookingApi.getLabBookings(user.labId);
        setBookings(res.data);
      } catch (err) {
        console.error('Failed to load lab bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLabBookings();
  }, [user]);

  const pending = bookings.filter(b => b.bookingStatus === 'pending');
  const completed = bookings.filter(b => b.bookingStatus === 'completed');
  const revenue = bookings
    .filter(b => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const displayConversations = [...conversations];
  if (chatPartner && !displayConversations.some(c => c._id === chatPartner.id)) {
    displayConversations.unshift({
      _id: chatPartner.id,
      userDetails: { name: chatPartner.name, role: 'patient' },
      lastMessage: { text: 'New conversation...', createdAt: new Date().toISOString() }
    });
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header className="page-header" style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.4rem', color: 'white' }}>Lab Operations Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome to the partner control room. Schedule walk-ins, assign agents, and upload report PDFs.</p>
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
          Operations Overview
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
            <span>Partner Messages</span>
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
                <div style={{ color: 'var(--text-secondary)', padding: '20px', textAlign: 'center' }}>No active conversations.</div>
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
                          <strong style={{ color: isSelected ? 'var(--primary)' : 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>
                            {c.userDetails.name}
                            <span className="badge badge-info" style={{ marginLeft: '6px', fontSize: '0.6rem' }}>{c.userDetails.role}</span>
                          </strong>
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
                <span style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.2 }}>💬</span>
                <h3>Your Messages</h3>
                <p>Select a conversation to start messaging.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <>
      {/* KPI Counters */}
      <div className="grid-3" style={{ marginBottom: '40px' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--warning)' }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>PENDING TASKS</span>
            <strong style={{ fontSize: '1.5rem', color: 'white' }}>{pending.length} Bookings</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--success)' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>COMPLETED WORK</span>
            <strong style={{ fontSize: '1.5rem', color: 'white' }}>{completed.length} Released</strong>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--primary)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>TOTAL REVENUE</span>
            <strong style={{ fontSize: '1.5rem', color: 'white' }}>{formatLKR(revenue)}</strong>
          </div>
        </div>

        <Link to="/lab/reviews" className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', textDecoration: 'none', cursor: 'pointer' }}>
          <div style={{ background: 'rgba(234, 179, 8, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--warning)' }}>
            <Star size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>PATIENT FEEDBACK</span>
            <strong style={{ fontSize: '1.5rem', color: 'white' }}>Manage Reviews</strong>
          </div>
        </Link>
      </div>

      {/* Quick Navigation link list */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <Link to="/lab/bookings" className="btn btn-secondary">Manage Bookings</Link>
        <Link to="/lab/results" className="btn btn-secondary">Upload Report PDFs</Link>
        <Link to="/lab/slots" className="btn btn-secondary">Manage Slots</Link>
        <Link to="/lab/tests" className="btn btn-secondary">Manage Tests</Link>
        <Link to="/lab/payouts" className="btn btn-secondary">Earnings & Payouts</Link>
        <Link to="/lab/reviews" className="btn btn-secondary">Manage Reviews</Link>
        <Link to="/lab/profile" className="btn btn-secondary">Lab Profile Editor</Link>
      </div>

      {/* Recent Booking orders */}
      <div>
        <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '20px' }}>Active Diagnostics Schedule</h2>
        {loading ? (
          <div style={{ color: 'var(--text-secondary)' }}>Loading schedule...</div>
        ) : (
          <BookingTable bookings={bookings.slice(0, 8)} isLab={true} />
        )}
      </div>
      </>)}
    </div>
  );
};

export default LabDashboard;
