import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import NotificationBell from './NotificationBell';
import { useThemeLanguage } from './ThemeLanguageContext';
import { translations } from '../../utils/translations';
import { Activity, LogOut, User as UserIcon, Bell, Sparkles } from 'lucide-react';
import NotificationTray from './NotificationTray';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme, language, changeLanguage } = useThemeLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/dashboard';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'lab') return '/lab/dashboard';
    if (user.role === 'doctor') return '/doctor/dashboard';
    return '/dashboard';
  };

  const t = translations[language]?.nav || translations.en.nav;

  return (
    <nav className="glass-nav" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border-color)',
      padding: '16px 0'
    }}>
      <div className="container flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          textDecoration: 'none',
          color: 'var(--text-primary)',
          fontWeight: 800,
          fontSize: '1.4rem',
          fontFamily: "'Outfit', sans-serif"
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            padding: '8px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
          }}>
            <Activity size={20} color="white" />
          </div>
          <span>Lab<span style={{ color: 'var(--primary)' }}>Flow</span></span>
        </Link>

        <div className="flex-align-center" style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
          <Link to="/tests" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'color 0.2s' }}>{t.tests}</Link>
          <Link to="/labs" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'color 0.2s' }}>{t.labs}</Link>
          <Link to="/about" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'color 0.2s' }}>{t.about}</Link>
          <Link to="/how-it-works" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'color 0.2s' }}>{t.howItWorks}</Link>
          <Link to="/health-trends" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 12px', borderRadius: '20px', textDecoration: 'none', fontWeight: 600, transition: 'all 0.2s' }}>
            <Activity size={14} /> Health Trends
          </Link>
          <Link to="/ai-symptoms" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', background: 'rgba(59, 130, 246, 0.1)', padding: '6px 12px', borderRadius: '20px', textDecoration: 'none', fontWeight: 600, transition: 'all 0.2s' }}>
            <Sparkles size={14} /> AI Symptom Checker
          </Link>
        </div>

        <div className="flex-align-center" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Language selector */}
          <select
            value={language}
            onChange={(e) => changeLanguage(e.target.value)}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              padding: '6px 10px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600,
              outline: 'none'
            }}
          >
            <option value="en">EN</option>
            <option value="si">සිං</option>
            <option value="ta">த</option>
          </select>

          {/* Outbox Notifications */}
          <NotificationTray />

          {/* Theme switcher */}
          <button
            onClick={toggleTheme}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              padding: '6px',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px'
            }}
            title="Toggle Theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <NotificationBell />
              <Link to={getDashboardLink()} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                <UserIcon size={16} />
                <span>{user?.name?.split(' ')[0]} ({user?.role})</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '8px', borderRadius: '8px' }} title={t.logout}>
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>{t.login}</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>{t.register}</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
