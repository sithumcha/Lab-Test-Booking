import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { Stethoscope, User, Mail, Lock, ShieldCheck, Building2, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

const DoctorRegister = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialization: '',
    slmcNumber: '',
    hospital: '',
    contactNumber: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await axiosInstance.post('/doctors/register', formData);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '60px 24px', display: 'flex', justifyContent: 'center' }}>
      <div className="glass-card" style={{ padding: '40px', maxWidth: '500px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '50%', display: 'inline-block', marginBottom: '16px' }}>
            <Stethoscope size={40} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: '8px' }}>Doctor Portal</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Register as a medical professional to view patient lab results instantly.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Full Name (with Title)</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', padding: '12px 16px' }}>
              <User size={18} color="var(--text-muted)" style={{ marginRight: '12px' }}/>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Dr. John Doe" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Email Address</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', padding: '12px 16px' }}>
              <Mail size={18} color="var(--text-muted)" style={{ marginRight: '12px' }}/>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="doctor@hospital.com" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Password</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', padding: '12px 16px' }}>
              <Lock size={18} color="var(--text-muted)" style={{ marginRight: '12px' }}/>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="Secure password" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Specialization</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', padding: '12px 16px' }}>
                <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} required placeholder="e.g. Cardiologist" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%' }} />
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>SLMC Number</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', padding: '12px 16px' }}>
                <ShieldCheck size={18} color="var(--text-muted)" style={{ marginRight: '8px' }}/>
                <input type="text" name="slmcNumber" value={formData.slmcNumber} onChange={handleChange} required placeholder="Reg. No." style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%' }} />
              </div>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Primary Hospital / Clinic</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', padding: '12px 16px' }}>
              <Building2 size={18} color="var(--text-muted)" style={{ marginRight: '12px' }}/>
              <input type="text" name="hospital" value={formData.hospital} onChange={handleChange} required placeholder="City Hospital" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Contact Number</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', padding: '12px 16px' }}>
              <Phone size={18} color="var(--text-muted)" style={{ marginRight: '12px' }}/>
              <input type="text" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required placeholder="+94 7X XXX XXXX" style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%' }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '16px', fontSize: '1rem', marginTop: '10px' }} disabled={loading}>
            {loading ? 'Registering...' : 'Register as Doctor'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already registered? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Login here</Link>
        </div>
      </div>
    </div>
  );
};

export default DoctorRegister;
