import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import axiosInstance from '../../api/axiosInstance';
import { Send, X, User } from 'lucide-react';

const LiveChatBox = ({ currentUserId, partnerId, partnerName, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const newSocket = io('http://localhost:5000/chat');
    setSocket(newSocket);

    newSocket.emit('join_chat', { userId: currentUserId, partnerId });

    newSocket.on('receive_message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [currentUserId, partnerId]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axiosInstance.get(`/chat/history/${partnerId}`);
        setMessages(res.data.data);
      } catch (err) {
        console.error('Failed to fetch chat history:', err);
      }
    };
    fetchHistory();
  }, [partnerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    const msgData = {
      senderId: currentUserId,
      receiverId: partnerId,
      text: newMessage
    };

    setMessages((prev) => [...prev, { ...msgData, createdAt: new Date().toISOString() }]);
    
    socket.emit('send_message', msgData);
    setNewMessage('');
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--bg-card)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRadius: '20px',
      border: '1px solid var(--border-color)',
      boxShadow: 'var(--glass-shadow)',
      overflow: 'hidden',
      position: 'relative',
      animation: 'slideUp 0.3s ease-out forwards'
    }}>
      <style>
        {`
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .chat-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .chat-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .chat-scrollbar::-webkit-scrollbar-thumb {
            background: var(--border-color);
            border-radius: 10px;
          }
        `}
      </style>

      {/* Clean Header */}
      <div style={{
        padding: '16px 20px',
        background: 'var(--primary-light)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: 'var(--primary)', 
            padding: '8px', 
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
          }}>
            <User size={18} color="white" />
          </div>
          <div>
            <strong style={{ color: 'var(--text-primary)', fontSize: '1.05rem', display: 'block', letterSpacing: '0.3px' }}>{partnerName}</strong>
            <span style={{ color: 'var(--success)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '500' }}>
              <span style={{ display: 'inline-block', width: '6px', height: '6px', background: 'var(--success)', borderRadius: '50%' }} />
              Online
            </span>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose} 
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--text-secondary)', 
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = 'var(--danger)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Chat Messages Area */}
      <div 
        className="chat-scrollbar"
        style={{
          flex: 1,
          padding: '20px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        {messages.length === 0 ? (
          <div style={{ 
            color: 'var(--text-muted)', 
            textAlign: 'center', 
            margin: 'auto',
            padding: '20px',
            background: 'var(--primary-light)',
            borderRadius: '16px',
            border: '1px dashed var(--primary)'
          }}>
            <p style={{ fontSize: '0.95rem', marginBottom: '4px', color: 'var(--text-primary)', fontWeight: '600' }}>Secure Chat Initiated</p>
            <p style={{ fontSize: '0.8rem' }}>Say hi to {partnerName}!</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div key={index} style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: isMe ? 'flex-end' : 'flex-start'
              }}>
                <div style={{
                  background: isMe ? 'var(--primary)' : 'var(--bg-dark)',
                  color: isMe ? 'white' : 'var(--text-primary)',
                  padding: '12px 16px',
                  borderRadius: '18px',
                  borderBottomRightRadius: isMe ? '4px' : '18px',
                  borderBottomLeftRadius: isMe ? '18px' : '4px',
                  fontSize: '0.95rem',
                  lineHeight: '1.4',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                  border: isMe ? 'none' : '1px solid var(--border-color)'
                }}>
                  {msg.text}
                </div>
                <div style={{ 
                  fontSize: '0.7rem', 
                  color: 'var(--text-muted)', 
                  marginTop: '6px',
                  padding: '0 4px'
                }}>
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} style={{
        padding: '16px 20px',
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        gap: '12px',
        alignItems: 'center'
      }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          style={{
            flex: 1,
            background: 'var(--bg-dark)',
            border: '1px solid var(--border-color)',
            borderRadius: '24px',
            padding: '12px 20px',
            color: 'var(--text-primary)',
            outline: 'none',
            fontSize: '0.95rem',
            transition: 'all 0.3s'
          }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--border-color)'; }}
        />
        <button 
          type="submit" 
          disabled={!newMessage.trim()} 
          style={{
            background: newMessage.trim() ? 'var(--primary)' : 'var(--border-color)',
            border: 'none',
            borderRadius: '50%',
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
            color: newMessage.trim() ? 'white' : 'var(--text-muted)',
            transition: 'all 0.3s',
            transform: newMessage.trim() ? 'scale(1)' : 'scale(0.95)'
          }}
        >
          <Send size={18} style={{ transform: newMessage.trim() ? 'translateX(2px) translateY(-1px)' : 'none', transition: 'all 0.2s' }} />
        </button>
      </form>
    </div>
  );
};

export default LiveChatBox;
