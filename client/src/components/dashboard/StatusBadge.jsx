import React from 'react';

const StatusBadge = ({ status, type = 'booking' }) => {
  const getBadgeClass = () => {
    if (type === 'payment') {
      switch (status) {
        case 'paid':
          return 'badge-success';
        case 'pending':
          return 'badge-pending';
        case 'failed':
        case 'refunded':
          return 'badge-danger';
        default:
          return 'badge-info';
      }
    } else {
      switch (status) {
        case 'completed':
          return 'badge-success';
        case 'pending':
          return 'badge-pending';
        case 'assigned':
        case 'approved':
          return 'badge-info';
        case 'collected':
        case 'processing':
          return 'badge-info'; // Blue/Cyan theme
        case 'cancelled':
          return 'badge-danger';
        default:
          return 'badge-pending';
      }
    }
  };

  const getStatusLabel = () => {
    if (!status) return 'Unknown';
    // Capitalize first letter
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <span className={`badge ${getBadgeClass()}`}>
      {getStatusLabel()}
    </span>
  );
};

export default StatusBadge;
