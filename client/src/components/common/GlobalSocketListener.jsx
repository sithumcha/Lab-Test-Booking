import React, { useEffect } from 'react';
import { io } from 'socket.io-client';
import useAuth from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const GlobalSocketListener = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    
    // Connect to the chat namespace
    const socket = io('http://localhost:5000/chat');
    
    // Join a personal room to receive global notifications
    socket.emit('join_global', user.id);

    // Request browser notification permission
    if (typeof Notification !== 'undefined' && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }

    socket.on('new_message_notification', (data) => {
      // data might be the old format (just message) or new format { message, notification }
      const msg = data.message || data;
      const notifRecord = data.notification;

      // Dispatch event for the Bell Icon
      if (notifRecord) {
        window.dispatchEvent(new CustomEvent('new_app_notification', { detail: { notification: notifRecord } }));
      }

      // Native Browser Notification
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const title = notifRecord ? 'New Notification' : 'New Message';
        const body = notifRecord ? notifRecord.content : msg.text;
        new Notification(title, { body, icon: '/vite.svg' });
      }

      // Audio notification
      
      // Toast Notification
      const snippet = msg.text && msg.text.length > 30 ? msg.text.substring(0, 30) + '...' : msg.text;
      const senderInfo = notifRecord ? notifRecord.content.split(':')[0] : 'New message';
      
      toast(`${senderInfo}: ${snippet}`, {
        icon: '💬',
        duration: 4000,
        style: {
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
          border: '1px solid var(--primary)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  return null; // This component doesn't render anything
};

export default GlobalSocketListener;
