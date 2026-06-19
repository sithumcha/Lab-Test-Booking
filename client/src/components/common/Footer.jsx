import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, ArrowRight, Activity } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      marginTop: 'auto',
      borderTop: '1px solid var(--border-color)',
      padding: '60px 0 20px',
      background: 'var(--bg-card)',
      color: 'var(--text-secondary)',
      fontSize: '0.95rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Subtle background glow */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        height: '1px',
        background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
        opacity: 0.5
      }} />

      <div className="container grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '40px', marginBottom: '60px' }}>
        
        {/* Brand Section */}
        <div>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary)', textDecoration: 'none', marginBottom: '20px' }}>
            <Activity size={28} />
            <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>LabFlow</span>
          </Link>
          <p style={{ lineHeight: '1.6', marginBottom: '24px', color: 'var(--text-muted)' }}>
            Empowering patients and labs with a seamless, digital booking and reporting experience. Health at your fingertips.
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <a href="#" className="social-icon"><Facebook size={18} /></a>
            <a href="#" className="social-icon"><Twitter size={18} /></a>
            <a href="#" className="social-icon"><Instagram size={18} /></a>
            <a href="#" className="social-icon"><Linkedin size={18} /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '20px', fontSize: '1.1rem', fontWeight: 600 }}>Quick Links</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Link to="/about" className="footer-link">About Us</Link>
            <Link to="/tests" className="footer-link">Available Tests</Link>
            <Link to="/labs" className="footer-link">Partner Labs</Link>
            <Link to="/how-it-works" className="footer-link">How it Works</Link>
          </div>
        </div>

        {/* Legal */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '20px', fontSize: '1.1rem', fontWeight: 600 }}>Legal & Support</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Link to="/terms" className="footer-link">Terms & Conditions</Link>
            <Link to="/privacy" className="footer-link">Privacy Policy</Link>
            <Link to="/contact" className="footer-link">Contact Support</Link>
            <Link to="/partner-with-us" className="footer-link">Partner with Us</Link>
          </div>
        </div>

        {/* Contact Info & Newsletter */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '20px', fontSize: '1.1rem', fontWeight: 600 }}>Contact Us</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <MapPin size={18} style={{ color: 'var(--primary)', marginTop: '2px' }} />
              <span style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>123 Health Avenue, Colombo 03,<br />Sri Lanka</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Phone size={18} style={{ color: 'var(--primary)' }} />
              <span style={{ color: 'var(--text-muted)' }}>+94 11 234 5678</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Mail size={18} style={{ color: 'var(--primary)' }} />
              <span style={{ color: 'var(--text-muted)' }}>support@labflow.lk</span>
            </div>
          </div>
          
          {/* Newsletter Input */}
          <div style={{ position: 'relative' }}>
            <input 
              type="email" 
              placeholder="Subscribe to our newsletter" 
              style={{
                width: '100%',
                padding: '12px 45px 12px 16px',
                borderRadius: '30px',
                border: '1px solid var(--border-color)',
                background: 'rgba(255,255,255,0.02)',
                color: 'var(--text-primary)',
                fontSize: '0.85rem',
                outline: 'none',
                boxSizing: 'border-box'
              }} 
            />
            <button style={{
              position: 'absolute',
              right: '4px',
              top: '4px',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--primary)',
              color: 'white',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

      </div>

      <div className="container" style={{ 
        paddingTop: '24px', 
        borderTop: '1px solid var(--border-color)', 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        fontSize: '0.85rem',
        color: 'var(--text-muted)'
      }}>
        <div>
          &copy; {new Date().getFullYear()} LabFlow (Pvt) Ltd. All rights reserved.
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span style={{ cursor: 'pointer' }}>Powered by AI</span>
          <span style={{ cursor: 'pointer' }}>Made with ❤️ in Sri Lanka</span>
        </div>
      </div>

      <style>{`
        .footer-link {
          color: var(--text-muted);
          text-decoration: none;
          transition: all 0.2s ease;
          display: inline-block;
          transform-origin: left;
        }
        .footer-link:hover {
          color: var(--primary);
          transform: translateX(6px);
        }
        .social-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.05);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-primary);
          text-decoration: none;
          transition: all 0.3s ease;
          border: 1px solid var(--border-color);
        }
        .social-icon:hover {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
          transform: translateY(-4px);
        }
      `}</style>
    </footer>
  );
};

export default Footer;
