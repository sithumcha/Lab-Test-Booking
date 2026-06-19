import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { labApi } from '../../api/labApi';
import useAuth from '../../hooks/useAuth';
import { ArrowLeft, Save, Building, Clock, MapPin, Upload } from 'lucide-react';
import MapLocationPicker from '../../components/common/MapLocationPicker';
import axiosInstance from '../../api/axiosInstance';

const LabProfileEditor = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('17:00');
  const [logo, setLogo] = useState('');
  const [banner, setBanner] = useState('');
  
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.labId) return;
      try {
        const res = await labApi.getLabProfile(user.labId);
        const lab = res.data.lab;
        setName(lab.name);
        setDescription(lab.description || '');
        setAddress(lab.address);
        setLat(lab.location?.coordinates[1] || '6.9068');
        setLng(lab.location?.coordinates[0] || '79.8781');
        setOpenTime(lab.workingHours?.open || '08:00');
        setCloseTime(lab.workingHours?.close || '17:00');
        setLogo(lab.logo || '');
        setBanner(lab.banner || '');
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleUploadImage = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    if (type === 'logo') setUploadingLogo(true);
    else setUploadingBanner(true);
    setMsg('');

    try {
      const res = await axiosInstance.post(`/labs/${user.labId}/upload-image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        if (type === 'logo') setLogo(res.data.url);
        else setBanner(res.data.url);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.labId) return;

    setSaving(true);
    setMsg('');
    try {
      await labApi.updateLabProfile(user.labId, {
        name,
        description,
        address,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        logo,
        banner,
        workingHours: {
          open: openTime,
          close: closeTime
        }
      });
      setMsg('Laboratory profile details saved successfully.');
      setTimeout(() => {
        navigate('/lab/dashboard');
      }, 1500);
    } catch (err) {
      setMsg('Failed to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading profile info...</div>;
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '650px' }}>
      <Link to="/lab/dashboard" style={{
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

      <div className="glass-card" style={{ padding: '30px' }}>
        <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Building size={18} color="var(--primary)" />
          Edit Laboratory Profile
        </h2>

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

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Laboratory / Branch Name</label>
            <input
              type="text"
              required
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>About / Description</label>
            <textarea
              className="form-input"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          <div className="form-group">
            <label>Clinic Address</label>
            <input
              type="text"
              required
              className="form-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          {/* Map Location Picker as primary coordinates selector */}
          <div className="form-group">
            <MapLocationPicker
              lat={lat}
              lng={lng}
              onChange={({ lat, lng }) => {
                setLat(lat.toString());
                setLng(lng.toString());
              }}
            />
          </div>

          {/* Logo & Banner Upload Grid */}
          <div className="grid-2" style={{ marginTop: '20px', marginBottom: '20px' }}>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Upload size={14} color="var(--primary)" />
                Laboratory Logo
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {logo && (
                  <img 
                    src={logo.startsWith('http') ? logo : `http://localhost:5000${logo}`} 
                    alt="Logo Preview" 
                    style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }} 
                  />
                )}
                <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage(e, 'logo')}
                    style={{ display: 'none' }}
                    id="logo-upload-input"
                  />
                  <label 
                    htmlFor="logo-upload-input"
                    className="btn btn-secondary"
                    style={{ display: 'block', textAlign: 'center', padding: '10px', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    {uploadingLogo ? 'Uploading...' : 'Choose Logo'}
                  </label>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Upload size={14} color="var(--primary)" />
                Banner Image
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {banner && (
                  <img 
                    src={banner.startsWith('http') ? banner : `http://localhost:5000${banner}`} 
                    alt="Banner Preview" 
                    style={{ width: '60px', height: '45px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-color)' }} 
                  />
                )}
                <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadImage(e, 'banner')}
                    style={{ display: 'none' }}
                    id="banner-upload-input"
                  />
                  <label 
                    htmlFor="banner-upload-input"
                    className="btn btn-secondary"
                    style={{ display: 'block', textAlign: 'center', padding: '10px', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    {uploadingBanner ? 'Uploading...' : 'Choose Banner'}
                  </label>
                </div>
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
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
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
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', marginTop: '10px' }}
          >
            <Save size={16} />
            <span>{saving ? 'Saving changes...' : 'Save Profile Details'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default LabProfileEditor;
