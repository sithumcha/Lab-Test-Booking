import React, { useState, useEffect, useRef } from 'react';
import { Smartphone, ShieldAlert, Trash2 } from 'lucide-react';

const NotificationTray = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const trayRef = useRef(null);

  // Load initial logs
  useEffect(() => {
    const saved = localStorage.getItem('labflow-notifications');
    if (saved) {
      try {
        setNotifications(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Sync state with localStorage
  const saveNotifications = (items) => {
    setNotifications(items);
    localStorage.setItem('labflow-notifications', JSON.stringify(items));
  };

  // Listen for outgoing SMS / Whatsapp mock events
  useEffect(() => {
    const handleNotification = (e) => {
      const newAlert = {
        id: Date.now(),
        text: e.detail,
        time: new Date().toLocaleTimeString()
      };
      const updated = [newAlert, ...notifications].slice(0, 15); // Cap logs at 15 items
      saveNotifications(updated);
      setUnread(true);
    };

    window.addEventListener('labflow-notification', handleNotification);

    // Auto-listen to clicks outside to close dropdown
    const handleClickOutside = (event) => {
      if (trayRef.current && !trayRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('labflow-notification', handleNotification);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notifications]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnread(false);
    }
  };

  const handleClearAll = () => {
    saveNotifications([]);
    setIsOpen(false);
  };

  return (
    <div ref={trayRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={handleToggle}
        style={{
          background: 'transparent',
          border: '1px solid var(--border-color)',
          color: 'var(--text-primary)',
          padding: '8px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          width: '36px',
          height: '36px'
        }}
        title="Outgoing Notification Simulation Console"
      >
        <Smartphone size={16} />
        {unread && (
          <span style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            width: '8px',
            height: '8px',
            background: 'var(--danger)',
            borderRadius: '50%',
            boxShadow: '0 0 8px var(--danger)'
          }}></span>
        )}
      </button>

      {isOpen && (
        <div className="glass-card" style={{
          position: 'absolute',
          right: 0,
          top: '45px',
          width: '320px',
          maxHeight: '380px',
          overflowY: 'auto',
          zIndex: 1100,
          padding: '16px',
          background: 'var(--bg-dark)',
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
          borderRadius: '12px',
          border: '1px solid var(--border-color)'
        }}>
          <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldAlert size={14} color="var(--warning)" />
              Simulation Outbox Tray
            </span>
            {notifications.length > 0 && (
              <button
                onClick={handleClearAll}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                title="Clear logs"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map((item) => (
              <div key={item.id} style={{
                background: 'rgba(0, 0, 0, 0.01)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '10px',
                fontSize: '0.75rem',
                lineHeight: '1.4'
              }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginBottom: '2px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Simulated Push</span>
                  <span>{item.time}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)', margin: 0, wordBreak: 'break-word' }}>{item.text}</p>
              </div>
            ))}

            {notifications.length === 0 && (
              <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                No outgoing SMS or WhatsApp payloads logged yet.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationTray;
