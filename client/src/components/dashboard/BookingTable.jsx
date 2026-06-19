import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import formatLKR from '../../utils/formatLKR';
import { formatDate } from '../../utils/dateHelpers';
import { Eye, Trash2, MessageSquare } from 'lucide-react';

const BookingTable = ({ bookings, isLab = false, onDelete, onChat }) => {
  if (!bookings || bookings.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px',
        background: 'var(--bg-card)',
        borderRadius: '16px',
        border: '1px solid var(--border-color)',
        color: 'var(--text-secondary)'
      }}>
        No bookings found.
      </div>
    );
  }

  return (
    <div className="table-container fade-in" style={{ background: 'var(--bg-card)', backdropFilter: 'blur(10px)' }}>
      <table>
        <thead>
          <tr>
            <th>Order Ref</th>
            <th>Appointment Date</th>
            <th>{isLab ? 'Patient' : 'Lab'}</th>
            <th>Tests</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'white' }}>
                {b._id.toString().substring(18).toUpperCase()}
              </td>
              <td>
                <div style={{ fontWeight: 600, color: 'white' }}>{formatDate(b.appointmentDate)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.timeSlot}</div>
              </td>
              <td>
                {isLab ? (
                  <div>
                    <div style={{ fontWeight: 600, color: 'white' }}>{b.patientId?.name || 'Patient'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.patientId?.phone}</div>
                  </div>
                ) : (
                  <div style={{ fontWeight: 600, color: 'white' }}>{b.labId?.name || 'Lab Partner'}</div>
                )}
              </td>
              <td style={{ fontSize: '0.85rem' }}>
                {b.tests?.length === 1 
                  ? b.tests[0].name 
                  : `${b.tests[0]?.name || 'Test'} + ${b.tests.length - 1} more`
                }
              </td>
              <td style={{ fontWeight: 700, color: 'white' }}>
                {formatLKR(b.totalAmount)}
              </td>
              <td>
                <StatusBadge status={b.paymentStatus} type="payment" />
              </td>
              <td>
                <StatusBadge status={b.bookingStatus} type="booking" />
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link
                    to={isLab ? `/lab/bookings/${b._id}` : `/book/confirm?bookingId=${b._id}`}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px' }}
                  >
                    <Eye size={12} />
                    <span>View</span>
                  </Link>
                  {onDelete && (
                    <button
                      onClick={() => onDelete(b._id)}
                      className="btn btn-danger"
                      style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px' }}
                      title="Delete History"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                  {onChat && !isLab && b.labId && (
                    <button
                      onClick={() => onChat(b.labId.userId || b.labId._id, b.labId.name)}
                      className="btn btn-primary"
                      style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px' }}
                      title="Chat with Lab"
                    >
                      <MessageSquare size={12} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BookingTable;
