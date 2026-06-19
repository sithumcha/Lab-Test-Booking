import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

export const useSocket = () => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to backend server
    const socket = io('http://localhost:5000');
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('[SOCKET CLIENT] Connected to tracking server');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('[SOCKET CLIENT] Disconnected from tracking server');
    });

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  /**
   * Subscribes to live location tracking for a booking
   * @param {string} bookingId Booking reference ID
   * @param {function} onLocationUpdate Callback callback(locationDetails)
   */
  const trackAgent = (bookingId, onLocationUpdate) => {
    if (!socketRef.current) return;

    socketRef.current.emit('join-booking-tracking', { bookingId });
    socketRef.current.on('agent-location-update', (data) => {
      if (data.bookingId === bookingId) {
        onLocationUpdate(data);
      }
    });

    // Listen for status changes
    socketRef.current.on('booking-status-changed', (data) => {
      if (data.bookingId === bookingId && window.location.reload) {
        window.location.reload(); // Refresh detail page on status update
      }
    });
  };

  /**
   * Unsubscribe from tracking updates
   */
  const untrackAgent = () => {
    if (!socketRef.current) return;
    socketRef.current.off('agent-location-update');
    socketRef.current.off('booking-status-changed');
  };

  return {
    isConnected,
    trackAgent,
    untrackAgent
  };
};

export default useSocket;
