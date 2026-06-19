import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import formatLKR from '../../utils/formatLKR';
import { Shield, Plus, Check, AlertCircle, TrendingUp, Users, Building, Landmark, Trash2, Calendar, FileText, Upload, Clock, MessageSquare } from 'lucide-react';
import MapLocationPicker from '../../components/common/MapLocationPicker';
import useAuth from '../../hooks/useAuth';
import LiveChatBox from '../../components/common/LiveChatBox';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('stats'); // 'stats' | 'labs' | 'onboard' | 'users' | 'bookings' | 'tests' | 'payouts' | 'messages'
  const [conversations, setConversations] = useState([]);
  const [chatPartner, setChatPartner] = useState(null);
  const [stats, setStats] = useState(null);
  const [labs, setLabs] = useState([]);
  const [users, setUsers] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [masterTests, setMasterTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // Onboard Lab Form state
  const [labName, setLabName] = useState('');
  const [labEmail, setLabEmail] = useState('');
  const [labPassword, setLabPassword] = useState('');
  const [labPhone, setLabPhone] = useState('');
  const [labAddress, setLabAddress] = useState('');
  const [labLat, setLabLat] = useState('6.9068');
  const [labLng, setLabLng] = useState('79.8781');
  const [labLogo, setLabLogo] = useState('');
  const [labBanner, setLabBanner] = useState('');
  const [labDescription, setLabDescription] = useState('');
  const [labOpenTime, setLabOpenTime] = useState('08:00');
  const [labCloseTime, setLabCloseTime] = useState('17:00');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [onboardSaving, setOnboardSaving] = useState(false);

  // Trigger Payout State
  const [selectedLabId, setSelectedLabId] = useState('');
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutSaving, setPayoutSaving] = useState(false);

  // Master Test catalog form state
  const [testName, setTestName] = useState('');
  const [testCategory, setTestCategory] = useState('');
  const [testDescription, setTestDescription] = useState('');
  const [testPrep, setTestPrep] = useState('None');
  const [testSample, setTestSample] = useState('Blood');
  const [testTAT, setTestTAT] = useState('24 Hours');
  const [editingTestId, setEditingTestId] = useState(null);

  const fetchStats = async () => {
    try {
      const res = await axiosInstance.get('/admin/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLabs = async () => {
    try {
      const res = await axiosInstance.get('/labs');
      setLabs(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axiosInstance.get('/admin/users');
      setUsers(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllBookings = async () => {
    try {
      const res = await axiosInstance.get('/admin/bookings');
      setAllBookings(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMasterTests = async () => {
    try {
      const res = await axiosInstance.get('/tests');
      setMasterTests(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await axiosInstance.get('/chat/conversations');
      setConversations(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'stats') {
          await fetchStats();
        } else if (activeTab === 'labs') {
          await fetchLabs();
        } else if (activeTab === 'payouts') {
          await fetchLabs();
        } else if (activeTab === 'users') {
          await fetchUsers();
        } else if (activeTab === 'bookings') {
          await fetchAllBookings();
        } else if (activeTab === 'tests') {
          await fetchMasterTests();
        } else if (activeTab === 'messages') {
          await fetchConversations();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [activeTab]);

  const handleApproveToggle = async (labId, currentlyApproved) => {
    setMsg('');
    try {
      await axiosInstance.put(`/admin/labs/${labId}/approve`, {
        approve: !currentlyApproved
      });
      setMsg(`Lab partner status updated successfully.`);
      await fetchLabs();
    } catch (err) {
      setMsg('Failed to update status.');
    }
  };

  const handleToggleVerifyUser = async (userId, currentlyVerified) => {
    setMsg('');
    try {
      await axiosInstance.put(`/admin/users/${userId}/verify`, {
        isVerified: !currentlyVerified
      });
      setMsg('User verification status updated successfully.');
      await fetchUsers();
    } catch (err) {
      setMsg('Failed to update user verification.');
    }
  };

  const handleUploadImage = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    if (type === 'logo') setUploadingLogo(true);
    else setUploadingBanner(true);
    setMsg('');

    try {
      const res = await axiosInstance.post('/labs/upload-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        if (type === 'logo') setLabLogo(res.data.url);
        else setLabBanner(res.data.url);
        setMsg(`${type === 'logo' ? 'Logo' : 'Banner'} uploaded successfully.`);
      }
    } catch (err) {
      console.error(err);
      setMsg('Failed to upload image.');
    } finally {
      if (type === 'logo') setUploadingLogo(false);
      else setUploadingBanner(false);
    }
  };

  const handleOnboardLab = async (e) => {
    e.preventDefault();
    setOnboardSaving(true);
    setMsg('');
    try {
      await axiosInstance.post('/labs', {
        name: labName,
        email: labEmail,
        password: labPassword,
        phone: labPhone,
        address: labAddress,
        lat: parseFloat(labLat),
        lng: parseFloat(labLng),
        description: labDescription,
        logo: labLogo,
        banner: labBanner,
        workingHours: {
          open: labOpenTime,
          close: labCloseTime
        }
      });
      setMsg('New lab partner onboarding successful.');
      setLabName('');
      setLabEmail('');
      setLabPassword('');
      setLabPhone('');
      setLabAddress('');
      setLabDescription('');
      setLabLogo('');
      setLabBanner('');
      setLabOpenTime('08:00');
      setLabCloseTime('17:00');
      setActiveTab('labs');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Onboarding failed.');
    } finally {
      setOnboardSaving(false);
    }
  };

  const handlePayoutSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLabId || !payoutAmount) return;

    setPayoutSaving(true);
    setMsg('');
    try {
      await axiosInstance.post('/admin/payouts', {
        labId: selectedLabId,
        amount: parseFloat(payoutAmount),
        periodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        periodEnd: new Date()
      });
      setMsg('Payout disbursement transaction registered successfully.');
      setPayoutAmount('');
      setSelectedLabId('');
    } catch (err) {
      setMsg('Failed to register payout.');
    } finally {
      setPayoutSaving(false);
    }
  };

  const handleSaveTestMaster = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const testData = {
        name: testName,
        category: testCategory,
        description: testDescription,
        preparation: testPrep,
        sampleType: testSample,
        turnaroundTime: testTAT
      };
      if (editingTestId) {
        await axiosInstance.put(`/tests/${editingTestId}`, testData);
        setMsg('Master test updated successfully.');
      } else {
        await axiosInstance.post('/tests', testData);
        setMsg('Master test created successfully.');
      }
      setEditingTestId(null);
      setTestName('');
      setTestCategory('');
      setTestDescription('');
      setTestPrep('None');
      setTestSample('Blood');
      setTestTAT('24 Hours');
      await fetchMasterTests();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to save master test.');
    }
  };

  const displayConversations = [...conversations];
  if (chatPartner && !displayConversations.some(c => c._id === chatPartner.id)) {
    displayConversations.unshift({
      _id: chatPartner.id,
      userDetails: { name: chatPartner.name, role: 'partner' },
      lastMessage: { text: 'New conversation...', createdAt: new Date().toISOString() }
    });
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header className="page-header" style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.4rem', color: 'white' }}>Admin Control Center</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Configure platform settings, onboard diagnostics labs, trigger payouts, and view global KPIs.</p>
      </header>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        background: 'rgba(0,0,0,0.2)',
        borderRadius: '8px',
        padding: '4px',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '4px'
      }}>
        {[
          { id: 'stats', label: 'Overview' },
          { id: 'labs', label: 'Lab List' },
          { id: 'onboard', label: 'Onboard Lab' },
          { id: 'users', label: 'Users' },
          { id: 'bookings', label: 'Bookings' },
          { id: 'tests', label: 'Test Catalog' },
          { id: 'payouts', label: 'Payouts' },
          { id: 'messages', label: 'Messages' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setMsg(''); }}
            style={{
              flex: '1 1 auto',
              background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              padding: '10px 16px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              minWidth: '100px'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {msg && (
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid var(--primary)',
          borderRadius: '8px',
          color: 'var(--primary)',
          padding: '12px',
          marginBottom: '20px',
          fontSize: '0.85rem'
        }}>
          {msg}
        </div>
      )}

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading panel details...</div>
      ) : (
        <div>
          {/* TAB 8: Messages */}
          {activeTab === 'messages' && (
            <div className="glass-card" style={{ display: 'flex', height: '600px', overflow: 'hidden', padding: 0 }}>
              {/* Sidebar */}
              <div style={{ width: '320px', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', background: 'var(--bg-dark)' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
                  <h2 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', margin: 0 }}>Admin Inbox</h2>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                  {displayConversations.length === 0 ? (
                    <div style={{ color: 'var(--text-secondary)', padding: '20px', textAlign: 'center' }}>No active conversations. Start a chat with a Lab from the Partner Registry!</div>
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

          {/* TAB 1: Platform KPIs overview */}
          {activeTab === 'stats' && stats && (
            <div>
              <div className="grid-3" style={{ marginBottom: '40px' }}>
                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--primary)' }}>
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>GROSS TRANSACTION</span>
                    <strong style={{ fontSize: '1.5rem', color: 'white' }}>{formatLKR(stats.grossRevenue)}</strong>
                  </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--success)' }}>
                    <Shield size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>PLATFORM COMMISSION (15%)</span>
                    <strong style={{ fontSize: '1.5rem', color: 'white' }}>{formatLKR(stats.platformCommission)}</strong>
                  </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '16px', borderRadius: '12px', color: 'var(--secondary)' }}>
                    <Users size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block' }}>ACTIVE PATIENTS</span>
                    <strong style={{ fontSize: '1.5rem', color: 'white' }}>{stats.patientCount} Users</strong>
                  </div>
                </div>
              </div>

              {/* Recent Orders log */}
              <div className="glass-card" style={{ padding: '30px' }}>
                <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px' }}>Recent Platform Activity</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Patient</th>
                        <th>Clinic Lab</th>
                        <th>Total Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentBookings?.map(b => (
                        <tr key={b._id}>
                          <td style={{ fontFamily: 'monospace', color: 'white' }}>{b._id.substring(18).toUpperCase()}</td>
                          <td style={{ color: 'white', fontWeight: 600 }}>{b.patientId?.name || 'Patient'}</td>
                          <td>{b.labId?.name || 'Lab Partner'}</td>
                          <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatLKR(b.totalAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Labs approval list */}
          {activeTab === 'labs' && (
            <div className="glass-card" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px' }}>Partner Registry</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Clinic Name</th>
                      <th>Address</th>
                      <th>Rating</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labs.map(lab => (
                      <tr key={lab._id}>
                        <td style={{ color: 'white', fontWeight: 600 }}>{lab.name}</td>
                        <td>{lab.address}</td>
                        <td style={{ color: 'var(--warning)' }}>★ {lab.rating || 'N/A'}</td>
                        <td>
                          <span className={`badge ${lab.isApproved ? 'badge-success' : 'badge-danger'}`}>
                            {lab.isApproved ? 'Approved' : 'Suspended'}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => handleApproveToggle(lab._id, lab.isApproved)}
                            className={`btn ${lab.isApproved ? 'btn-danger' : 'btn-primary'}`}
                            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px', marginRight: '8px' }}
                          >
                            {lab.isApproved ? 'Suspend' : 'Approve'}
                          </button>
                          <button
                            onClick={() => {
                              setChatPartner({ id: lab.userId, name: lab.name });
                              setActiveTab('messages');
                            }}
                            className="btn btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                          >
                            <MessageSquare size={14} style={{ display: 'inline', marginRight: '4px' }} />
                            Chat
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Onboard New Lab Form */}
          {activeTab === 'onboard' && (
            <div className="glass-card" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '24px' }}>Onboard Partner Laboratory</h3>
              <form onSubmit={handleOnboardLab}>
                <div className="form-group">
                  <label>Laboratory Name</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Asiri Laboratories"
                    value={labName}
                    onChange={(e) => setLabName(e.target.value)}
                  />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label>Staff Contact Email</label>
                    <input
                      type="email"
                      required
                      className="form-input"
                      placeholder="e.g. staff@asiri.lk"
                      value={labEmail}
                      onChange={(e) => setLabEmail(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Security Password</label>
                    <input
                      type="password"
                      required
                      className="form-input"
                      placeholder="Minimum 6 chars"
                      value={labPassword}
                      onChange={(e) => setLabPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label>Clinic Address</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. 181 Kirula Road, Colombo 5"
                      value={labAddress}
                      onChange={(e) => setLabAddress(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Contact Number</label>
                    <input
                      type="tel"
                      required
                      className="form-input"
                      placeholder="e.g. +94 77 123 4567"
                      value={labPhone}
                      onChange={(e) => setLabPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>About / Description</label>
                  <textarea
                    className="form-input"
                    placeholder="Provide details about the diagnostic lab, certifications, history..."
                    rows={3}
                    value={labDescription}
                    onChange={(e) => setLabDescription(e.target.value)}
                  />
                </div>

                {/* Logo Upload Section */}
                <div className="form-group" style={{ marginTop: '20px', marginBottom: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Upload size={14} color="var(--primary)" />
                    <span>Laboratory Logo</span>
                  </label>
                  <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    {labLogo && (
                      <img 
                        src={labLogo.startsWith('http') ? labLogo : `http://localhost:5000${labLogo}`} 
                        alt="Logo Preview" 
                        style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }} 
                      />
                    )}
                    <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadImage(e, 'logo')}
                        style={{ display: 'none' }}
                        id="logo-upload-onboard"
                      />
                      <label 
                        htmlFor="logo-upload-onboard"
                        className="btn btn-secondary"
                        style={{ display: 'block', textAlign: 'center', padding: '10px', fontSize: '0.8rem', cursor: 'pointer', marginBottom: 0 }}
                      >
                        {uploadingLogo ? 'Uploading...' : 'Choose Logo'}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label>Opening Time</label>
                    <div style={{ position: 'relative' }}>
                      <Clock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        type="time"
                        required
                        className="form-input"
                        value={labOpenTime}
                        onChange={(e) => setLabOpenTime(e.target.value)}
                        style={{ paddingLeft: '48px' }}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Closing Time</label>
                    <div style={{ position: 'relative' }}>
                      <Clock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        type="time"
                        required
                        className="form-input"
                        value={labCloseTime}
                        onChange={(e) => setLabCloseTime(e.target.value)}
                        style={{ paddingLeft: '48px' }}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <MapLocationPicker
                    lat={labLat}
                    lng={labLng}
                    onChange={({ lat, lng }) => {
                      setLabLat(lat.toString());
                      setLabLng(lng.toString());
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={onboardSaving}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                >
                  <Plus size={16} />
                  <span>{onboardSaving ? 'Onboarding...' : 'Onboard Partner Lab'}</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: Users registry list */}
          {activeTab === 'users' && (
            <div className="glass-card" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px' }}>User Registry</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id}>
                        <td style={{ color: 'white', fontWeight: 600 }}>{u.name}</td>
                        <td>{u.email || 'N/A'}</td>
                        <td>{u.phone || 'N/A'}</td>
                        <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                        <td>
                          <span className={`badge ${u.isVerified ? 'badge-success' : 'badge-danger'}`}>
                            {u.isVerified ? 'Verified' : 'Unverified'}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => handleToggleVerifyUser(u._id, u.isVerified)}
                            className={`btn ${u.isVerified ? 'btn-danger' : 'btn-primary'}`}
                            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                          >
                            {u.isVerified ? 'Revoke' : 'Verify'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: Bookings list */}
          {activeTab === 'bookings' && (
            <div className="glass-card" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px' }}>All Platform Bookings</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Patient</th>
                      <th>Lab</th>
                      <th>Date / Slot</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allBookings.map(b => (
                      <tr key={b._id}>
                        <td style={{ fontFamily: 'monospace', color: 'white' }}>{b._id.substring(18).toUpperCase()}</td>
                        <td style={{ color: 'white', fontWeight: 600 }}>
                          <div>{b.patientId?.name || 'Patient'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{b.patientId?.email}</div>
                        </td>
                        <td>{b.labId?.name || 'Lab Partner'}</td>
                        <td>
                          <div>{new Date(b.appointmentDate).toLocaleDateString()}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{b.timeSlot}</div>
                        </td>
                        <td style={{ fontWeight: 700, color: 'white' }}>{formatLKR(b.totalAmount)}</td>
                        <td>
                          <span className={`badge ${b.paymentStatus === 'paid' ? 'badge-success' : 'badge-pending'}`}>
                            {b.paymentStatus}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${
                            b.bookingStatus === 'completed' ? 'badge-success' :
                            b.bookingStatus === 'cancelled' ? 'badge-danger' :
                            b.bookingStatus === 'pending' ? 'badge-pending' : 'badge-info'
                          }`}>
                            {b.bookingStatus}
                          </span>
                        </td>
                        <td>
                          {b.bookingStatus !== 'cancelled' && b.bookingStatus !== 'completed' && (
                            <button
                              onClick={async () => {
                                if (window.confirm('Cancel this booking?')) {
                                  try {
                                    await axiosInstance.put(`/bookings/${b._id}/cancel`);
                                    setMsg('Booking cancelled successfully.');
                                    await fetchAllBookings();
                                  } catch (e) {
                                    setMsg('Failed to cancel booking.');
                                  }
                                }
                              }}
                              className="btn btn-danger"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: Test catalog */}
          {activeTab === 'tests' && (
            <div className="grid-3" style={{ alignItems: 'start' }}>
              <div className="glass-card" style={{ gridColumn: 'span 1' }}>
                <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px' }}>
                  {editingTestId ? 'Edit Master Test' : 'Add Master Test'}
                </h3>
                <form onSubmit={handleSaveTestMaster}>
                  <div className="form-group">
                    <label>Test Name</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={testName}
                      onChange={(e) => setTestName(e.target.value)}
                      placeholder="e.g. Full Blood Count"
                    />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={testCategory}
                      onChange={(e) => setTestCategory(e.target.value)}
                      placeholder="e.g. Hematology"
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      className="form-input"
                      value={testDescription}
                      onChange={(e) => setTestDescription(e.target.value)}
                      placeholder="About test..."
                      rows={3}
                    />
                  </div>
                  <div className="form-group">
                    <label>Preparation Instructions</label>
                    <input
                      type="text"
                      className="form-input"
                      value={testPrep}
                      onChange={(e) => setTestPrep(e.target.value)}
                      placeholder="e.g. Fasting for 12 hours"
                    />
                  </div>
                  <div className="form-group">
                    <label>Sample Type</label>
                    <input
                      type="text"
                      className="form-input"
                      value={testSample}
                      onChange={(e) => setTestSample(e.target.value)}
                      placeholder="e.g. Blood, Urine"
                    />
                  </div>
                  <div className="form-group">
                    <label>Turnaround Time</label>
                    <input
                      type="text"
                      className="form-input"
                      value={testTAT}
                      onChange={(e) => setTestTAT(e.target.value)}
                      placeholder="e.g. 24 Hours"
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '10px' }}>
                      {editingTestId ? 'Save' : 'Create'}
                    </button>
                    {editingTestId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTestId(null);
                          setTestName('');
                          setTestCategory('');
                          setTestDescription('');
                          setTestPrep('None');
                          setTestSample('Blood');
                          setTestTAT('24 Hours');
                        }}
                        className="btn btn-secondary"
                        style={{ padding: '10px' }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="glass-card" style={{ gridColumn: 'span 2' }}>
                <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px' }}>Master Catalog</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Sample / TAT</th>
                        <th>Prep</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {masterTests.map(t => (
                        <tr key={t._id}>
                          <td style={{ color: 'white', fontWeight: 600 }}>{t.name}</td>
                          <td>{t.category}</td>
                          <td>
                            <div>{t.sampleType}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t.turnaroundTime}</div>
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>{t.preparation}</td>
                          <td>
                            <button
                              onClick={() => {
                                setEditingTestId(t._id);
                                setTestName(t.name);
                                setTestCategory(t.category);
                                setTestDescription(t.description || '');
                                setTestPrep(t.preparation || 'None');
                                setTestSample(t.sampleType || 'Blood');
                                setTestTAT(t.turnaroundTime || '24 Hours');
                              }}
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: Payout Settlements */}
          {activeTab === 'payouts' && (
            <div className="glass-card" style={{ padding: '30px', maxWidth: '500px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Landmark size={18} color="var(--primary)" />
                Settle Payout Commission
              </h3>

              <form onSubmit={handlePayoutSubmit}>
                <div className="form-group">
                  <label>Choose Laboratory</label>
                  <select
                    className="form-input"
                    value={selectedLabId}
                    onChange={(e) => setSelectedLabId(e.target.value)}
                    style={{ background: 'rgba(15, 20, 36, 0.9)' }}
                    required
                  >
                    <option value="">-- Select Lab --</option>
                    {labs.map(l => (
                      <option key={l._id} value={l._id}>{l.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Disbursement Amount (LKR)</label>
                  <input
                    type="number"
                    required
                    className="form-input"
                    placeholder="e.g. 45000"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={payoutSaving || !selectedLabId}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                >
                  <span>{payoutSaving ? 'Processing payout...' : 'Trigger Lab Payout'}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
