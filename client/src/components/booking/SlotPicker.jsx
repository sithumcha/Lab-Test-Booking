import React, { useState, useEffect } from 'react';
import { getNext7Days } from '../../utils/dateHelpers';
import { labApi } from '../../api/labApi';
import { Calendar, Clock } from 'lucide-react';

const SlotPicker = ({ labId, onSelect, selectedSlot, selectedDate }) => {
  const dates = getNext7Days();
  const [activeDateIndex, setActiveDateIndex] = useState(0);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSlots = async () => {
      if (!labId) return;
      setLoading(true);
      try {
        const res = await labApi.getLabSlots(labId);
        // Filter slots matching selected dayOfWeek
        const activeDayOfWeek = dates[activeDateIndex].dayOfWeek;
        const matched = res.data.filter(s => s.dayOfWeek === activeDayOfWeek);
        setAvailableSlots(matched);
      } catch (err) {
        console.error('Error fetching lab slots:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [labId, activeDateIndex]);

  const handleSelectSlot = (slotTime) => {
    onSelect(slotTime, dates[activeDateIndex].dateStr);
  };

  return (
    <div style={{ marginTop: '20px' }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Calendar size={18} color="var(--primary)" />
        Select Date & Time Slot
      </h3>

      {/* Date Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '10px',
        marginBottom: '20px'
      }}>
        {dates.map((dateObj, idx) => {
          const isSelected = activeDateIndex === idx;
          return (
            <button
              key={dateObj.dateStr}
              type="button"
              onClick={() => setActiveDateIndex(idx)}
              style={{
                flex: '0 0 auto',
                background: isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                color: isSelected ? 'white' : 'var(--text-secondary)',
                borderRadius: '8px',
                padding: '10px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' }}>
                {dateObj.dayOfWeek.substring(0, 3)}
              </span>
              <span style={{ fontSize: '1rem', fontWeight: 700 }}>
                {dateObj.displayDate}
              </span>
            </button>
          );
        })}
      </div>

      {/* Slots Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Loading slots...</div>
      ) : availableSlots.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '30px',
          background: 'rgba(255,255,255,0.02)',
          borderRadius: '8px',
          border: '1px solid var(--border-color)',
          color: 'var(--text-muted)'
        }}>
          No available slots for this day. Please select another date.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: '12px'
        }}>
          {availableSlots.map((slotObj) => {
            const slotTime = `${slotObj.startTime} - ${slotObj.endTime}`;
            const isSelected = selectedSlot === slotTime && selectedDate === dates[activeDateIndex].dateStr;
            
            return (
              <button
                key={slotObj._id}
                type="button"
                onClick={() => handleSelectSlot(slotTime)}
                style={{
                  background: isSelected ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                  color: isSelected ? 'white' : 'var(--text-primary)',
                  padding: '12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  transition: 'all 0.2s ease'
                }}
              >
                <Clock size={14} />
                {slotTime}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SlotPicker;
