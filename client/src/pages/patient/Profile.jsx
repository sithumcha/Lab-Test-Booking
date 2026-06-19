import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { User, UserPlus, Trash2, Mail, Phone, Save } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, addFamilyMember, deleteFamilyMember } = useAuth();
  
  // Profile state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  // Family state
  const [memberName, setMemberName] = useState('');
  const [memberAge, setMemberAge] = useState('');
  const [memberGender, setMemberGender] = useState('Male');
  const [memberRelation, setMemberRelation] = useState('Spouse');
  const [familySaving, setFamilySaving] = useState(false);
  const [familyMsg, setFamilyMsg] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg('');
    try {
      await updateProfile({ name, email });
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileMsg('Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddFamily = async (e) => {
    e.preventDefault();
    if (!memberName || !memberAge) return;
    
    setFamilySaving(true);
    setFamilyMsg('');
    try {
      await addFamilyMember({
        name: memberName,
        age: parseInt(memberAge),
        gender: memberGender,
        relation: memberRelation
      });
      // Clear inputs
      setMemberName('');
      setMemberAge('');
      setFamilyMsg('Family member registered successfully.');
    } catch (err) {
      setFamilyMsg('Failed to register family member.');
    } finally {
      setFamilySaving(false);
    }
  };

  const handleDeleteFamily = async (memberId) => {
    if (!window.confirm('Are you sure you want to remove this family member?')) return;
    try {
      await deleteFamilyMember(memberId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 24px' }}>
      <header className="page-header" style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.4rem', color: 'white' }}>Profile Settings</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your personal details and register household family members.</p>
      </header>

      <div className="grid-2">
        {/* Profile Card */}
        <div className="glass-card" style={{ padding: '30px' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={18} color="var(--primary)" />
            Personal Details
          </h2>

          {profileMsg && (
            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid var(--primary)',
              borderRadius: '8px',
              color: 'var(--primary)',
              padding: '12px',
              marginBottom: '20px',
              fontSize: '0.85rem'
            }}>
              {profileMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                required
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '48px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Phone Number (Verified)</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  disabled
                  className="form-input"
                  value={user?.phone || 'No phone number linked'}
                  style={{ paddingLeft: '48px', opacity: 0.6, cursor: 'not-allowed' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
            >
              <Save size={16} />
              <span>{profileSaving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </div>

        {/* Family Member Card */}
        <div className="glass-card" style={{ padding: '30px' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={18} color="var(--secondary)" />
            Family Member Profiles
          </h2>

          {/* Add member form */}
          <form onSubmit={handleAddFamily} style={{
            background: 'rgba(0,0,0,0.02)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <h4 style={{ fontSize: '0.85rem', color: 'white', marginBottom: '12px' }}>Onboard Family Member</h4>
            
            {familyMsg && (
              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid var(--success)',
                borderRadius: '8px',
                color: 'var(--success)',
                padding: '10px',
                marginBottom: '14px',
                fontSize: '0.8rem'
              }}>
                {familyMsg}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <input
                type="text"
                required
                className="form-input"
                placeholder="Full Name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                style={{ padding: '8px 12px', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
              <input
                type="number"
                required
                min={1}
                max={120}
                className="form-input"
                placeholder="Age"
                value={memberAge}
                onChange={(e) => setMemberAge(e.target.value)}
                style={{ flex: 1, padding: '8px 12px', fontSize: '0.85rem' }}
              />

              <select
                className="form-input"
                value={memberGender}
                onChange={(e) => setMemberGender(e.target.value)}
                style={{ flex: 1.5, padding: '8px 12px', fontSize: '0.85rem', background: '#ffffff' }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <select
                className="form-input"
                value={memberRelation}
                onChange={(e) => setMemberRelation(e.target.value)}
                style={{ flex: 1.5, padding: '8px 12px', fontSize: '0.85rem', background: '#ffffff' }}
              >
                <option value="Spouse">Spouse</option>
                <option value="Son">Son</option>
                <option value="Daughter">Daughter</option>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Sibling">Sibling</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={familySaving}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '10px', fontSize: '0.8rem' }}
            >
              Add Family Member
            </button>
          </form>

          {/* List existing */}
          <div>
            <h4 style={{ fontSize: '0.9rem', color: 'white', marginBottom: '12px' }}>Registered Dependents</h4>
            {!user?.familyMembers || user.familyMembers.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No family members registered yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {user.familyMembers.map((member) => (
                  <div
                    key={member._id}
                    className="flex-between"
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      padding: '12px 16px'
                    }}
                  >
                    <div>
                      <strong style={{ color: 'white', fontSize: '0.9rem' }}>{member.name}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>
                        {member.relation} • {member.age} yrs • {member.gender}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFamily(member._id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--danger)',
                        cursor: 'pointer',
                        padding: '4px'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
