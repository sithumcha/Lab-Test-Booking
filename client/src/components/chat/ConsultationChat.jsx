import React, { useState, useEffect, useRef } from 'react';
import { X, Send, User, Stethoscope } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const ConsultationChat = ({ bookingId, receiverId, receiverName, receiverRole, onClose }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const res = await axiosInstance.get(`/messages/${bookingId}`);
      setMessages(res.data.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    // Poll every 5 seconds for new messages (Simple polling strategy)
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [bookingId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsgText = inputText.trim();
    setInputText('');

    // Optimistic UI update
    const optimisticMsg = {
      _id: Date.now().toString(),
      senderId: { _id: user.id || user._id },
      text: newMsgText,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      await axiosInstance.post('/messages', {
        bookingId,
        receiverId,
        text: newMsgText
      });
      // Fetch fresh to ensure proper ID and order
      fetchMessages();
    } catch (err) {
      toast.error('Failed to send message');
      setMessages(prev => prev.filter(m => m._id !== optimisticMsg._id));
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '350px',
      height: '500px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border-color)',
      borderRadius: '16px',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
      zIndex: 1000,
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '50%' }}>
            {receiverRole === 'doctor' ? <Stethoscope size={18} /> : <User size={18} />}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1rem' }}>{receiverName}</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Online Consultation</div>
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex' }}>
          <X size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div style={{
        flex: 1,
        padding: '16px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: 'var(--bg-dark)'
      }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '20px' }}>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', margin: 'auto' }}>
            <p style={{ fontSize: '0.9rem' }}>No messages yet.</p>
            <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Send a message to start the consultation.</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = msg.senderId?._id === (user.id || user._id);
            return (
              <div key={msg._id} style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                background: isMe ? 'var(--primary)' : 'var(--bg-card)',
                color: isMe ? 'white' : 'var(--text-primary)',
                padding: '10px 14px',
                borderRadius: isMe ? '16px 16px 0 16px' : '16px 16px 16px 0',
                fontSize: '0.9rem',
                border: isMe ? 'none' : '1px solid var(--border-color)',
                boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
              }}>
                <div>{msg.text}</div>
                <div style={{ 
                  fontSize: '0.65rem', 
                  marginTop: '4px', 
                  textAlign: isMe ? 'right' : 'left',
                  opacity: isMe ? 0.8 : 0.5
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
      <div style={{
        padding: '16px',
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)'
      }}>
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            style={{
              flex: 1,
              background: 'var(--bg-dark)',
              border: '1px solid var(--border-color)',
              borderRadius: '20px',
              padding: '10px 16px',
              color: 'var(--text-primary)',
              outline: 'none',
              fontSize: '0.9rem'
            }}
          />
          <button 
            type="submit"
            disabled={!inputText.trim()}
            style={{
              background: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: inputText.trim() ? 'pointer' : 'not-allowed',
              opacity: inputText.trim() ? 1 : 0.5
            }}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ConsultationChat;
