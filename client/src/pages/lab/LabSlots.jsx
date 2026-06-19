import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { labApi } from '../../api/labApi';
import useAuth from '../../hooks/useAuth';
import { ArrowLeft, Clock, Plus, Trash2, Save } from 'lucide-react';

const LabSlots = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  // New slot inputs
  const [day, setDay] = useState('Monday');
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('09:00');
  const [capacity, setCapacity] = useState('5');

  useEffect(() => {
    const fetchSlots = async () => {
      if (!user?.labId) return;
      try {
        const res = await labApi.getLabSlots(user.labId);
        setSlots(res.data);
      } catch (err) {
        console.error('Failed to load slots:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSlots();
  }, [user]);

  const handleAddSlot = (e) => {
    e.preventDefault();
    const newSlot = {
      dayOfWeek: day,
      startTime: start,
      endTime: end,
      maxBookings: parseInt(capacity)
    };
    
    // Check duplication
    const duplicate = slots.some(s => s.dayOfWeek === day && s.startTime === start && s.endTime === end);
    if (duplicate) {
      setMsg('Slot already added to configuration.');
      return;
    }

    setSlots([...slots, newSlot]);
    setMsg('');
  };

  const handleRemoveSlot = (index) => {
    const updated = [...slots];
    updated.splice(index, 1);
    setSlots(updated);
  };

  const handleSaveSlots = async () => {
    if (!user?.labId) return;
    setSaving(true);
    setMsg('');
    try {
      await labApi.updateLabSlots(user.labId, slots);
      setMsg('Time slot schedules updated successfully.');
      setTimeout(() => {
        navigate('/lab/dashboard');
      }, 1500);
    } catch (err) {
      setMsg('Failed to save configuration slots.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>Loading slots setup...</div>;
  }

  return (
    <div className="container fade-in" style={{ padding: '40px 24px', maxWidth: '850px' }}>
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

      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Builder controls */}
        <div className="glass-card" style={{ gridColumn: 'span 1' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} color="var(--primary)" />
            Add Slot Interval
          </h3>

          <form onSubmit={handleAddSlot}>
            <div className="form-group">
              <label>Day of Week</label>
              <select
                className="form-input"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                style={{ background: '#ffffff' }}
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Start Time</label>
              <input
                type="time"
                className="form-input"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>End Time</label>
              <input
                type="time"
                className="form-input"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Booking Capacity</label>
              <input
                type="number"
                min={1}
                max={50}
                className="form-input"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              style={{ width: '100%', padding: '10px' }}
            >
              Add to Schedule
            </button>
          </form>
        </div>

        {/* Existing slots configuration */}
        <div className="glass-card" style={{ gridColumn: 'span 2' }}>
          <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white' }}>Current Capacity Schedule</h3>
            <button
              onClick={handleSaveSlots}
              disabled={saving}
              className="btn btn-primary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
            </button>
          </div>

          {msg && (
            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid var(--primary)',
              borderRadius: '8px',
              color: 'var(--primary)',
              padding: '10px',
              marginBottom: '20px',
              fontSize: '0.8rem'
            }}>
              {msg}
            </div>
          )}

          {slots.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No slots configured. Use the builder panel to add slots.
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Time Interval</th>
                    <th>Max Bookings</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((s, idx) => (
                    <tr key={idx}>
                      <td style={{ color: 'white', fontWeight: 600 }}>{s.dayOfWeek}</td>
                      <td>{s.startTime} - {s.endTime}</td>
                      <td>{s.maxBookings} patients</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(idx)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LabSlots;
