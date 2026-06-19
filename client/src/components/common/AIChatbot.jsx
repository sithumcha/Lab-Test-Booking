import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, MessageSquare } from 'lucide-react';
import { useThemeLanguage } from './ThemeLanguageContext';
import { translations } from '../../utils/translations';
import chatApi from '../../api/chatApi';

const AIChatbot = () => {
  const { theme, language } = useThemeLanguage();
  const t = translations[language]?.aiChat || translations.en.aiChat;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      text: t.welcome,
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const chatEndRef = useRef(null);

  // Sync welcome message on language change if no other messages exist
  useEffect(() => {
    setMessages(prev => {
      if (prev.length <= 1) {
        return [
          {
            id: 'welcome',
            text: t.welcome,
            sender: 'ai',
            timestamp: new Date()
          }
        ];
      }
      return prev;
    });
  }, [language, t.welcome]);

  // Scroll to bottom on updates
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    // Add user message
    const userMsg = {
      id: `user-${Date.now()}`,
      text: query,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await chatApi.sendMessage(query, language);
      const botReply = {
        id: `bot-${Date.now()}`,
        text: response.reply || 'Sorry, I couldn\'t process that request.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botReply]);
    } catch (err) {
      console.error('Chat error:', err);
      const errorReply = {
        id: `bot-err-${Date.now()}`,
        text: language === 'si' 
          ? 'සමාවන්න, සම්බන්ධතා දෝෂයක් ඇති විය. කරුණාකර නැවත උත්සාහ කරන්න.' 
          : language === 'ta'
          ? 'மன்னிக்கவும், ஒரு பிணைய பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.'
          : 'Sorry, a network connection error occurred. Please try again.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorReply]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const quickReplies = [
    { text: t.suggestPrep, query: 'Fasting tests preparation guidelines' },
    { text: t.suggestTests, query: 'List available tests' },
    { text: t.suggestFamily, query: 'How to book tests for family members' },
    { text: t.suggestTracking, query: 'Track collection agents on live map' }
  ];

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000 }}>
      {/* Styles Injection */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes bounce-dot {
          0%, 80%, 100% { transform: scale(0.3); opacity: 0.5; }
          40% { transform: scale(1.0); opacity: 1; }
        }
        @keyframes slideUpChat {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulseBubble {
          0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
          70% { box-shadow: 0 0 0 12px rgba(59, 130, 246, 0); }
          100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
        }
        .chat-container-animate {
          animation: slideUpChat 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .chat-bubble-pulse {
          animation: pulseBubble 2s infinite;
        }
        .chat-scroll-bar::-webkit-scrollbar {
          width: 5px;
        }
        .chat-scroll-bar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.02);
        }
        .chat-scroll-bar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.3);
          border-radius: 10px;
        }
        .chat-scroll-bar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.5);
        }
        .quick-reply-chip {
          background: rgba(59, 130, 246, 0.08);
          border: 1px solid rgba(59, 130, 246, 0.15);
          border-radius: 16px;
          padding: 6px 12px;
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-block;
        }
        .quick-reply-chip:hover {
          background: var(--primary);
          color: #ffffff !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 10px rgba(59, 130, 246, 0.2);
        }
      `}} />

      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chat-bubble-pulse"
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15)',
            transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            transform: 'scale(1)',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08) translateY(-3px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1) translateY(0)'}
          title={t.bubbleTitle}
        >
          <MessageSquare size={26} color="#ffffff" style={{ pointerEvents: 'none' }} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className="chat-container-animate glass-card"
          style={{
            width: '380px',
            height: '520px',
            display: 'flex',
            flexDirection: 'column',
            padding: 0,
            overflow: 'hidden',
            borderRadius: '20px',
            background: 'var(--bg-card)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--glass-shadow)',
            maxWidth: '90vw',
            maxHeight: '80vh',
            transformOrigin: 'bottom right'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px 20px',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Bot size={20} color="#ffffff" />
              </div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '1rem', color: '#ffffff' }}>
                  {t.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80' }}></span>
                  <div style={{ fontSize: '0.75rem', opacity: 0.9, color: '#e0e7ff' }}>
                    {t.statusOnline}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <X size={20} color="#ffffff" />
            </button>
          </div>

          {/* Conversation Feed */}
          <div
            className="chat-scroll-bar"
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            {messages.map((msg) => {
              const isAI = msg.sender === 'ai';
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: isAI ? 'flex-start' : 'flex-end',
                    maxWidth: '85%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isAI ? 'flex-start' : 'flex-end'
                  }}
                >
                  <div
                    style={{
                      background: isAI
                        ? 'rgba(59, 130, 246, 0.05)'
                        : 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                      border: isAI ? '1px solid var(--border-color)' : 'none',
                      borderRadius: isAI ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
                      padding: '12px 16px',
                      boxShadow: isAI ? '0 2px 8px rgba(0, 0, 0, 0.02)' : '0 4px 12px rgba(59, 130, 246, 0.15)',
                      wordBreak: 'break-word',
                      whiteSpace: 'pre-line'
                    }}
                  >
                    <div style={{ fontSize: '0.9rem', lineHeight: '1.45', color: isAI ? 'var(--text-primary)' : '#ffffff' }}>
                      {msg.text}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--text-muted)',
                      marginTop: '4px',
                      padding: '0 4px'
                    }}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div style={{ alignSelf: 'flex-start', maxWidth: '85%' }}>
                <div
                  style={{
                    background: 'rgba(59, 130, 246, 0.05)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '18px 18px 18px 4px',
                    padding: '12px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)', animation: 'bounce-dot 1.4s infinite ease-in-out' }}></div>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--secondary)', animation: 'bounce-dot 1.4s infinite ease-in-out 0.2s' }}></div>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)', animation: 'bounce-dot 1.4s infinite ease-in-out 0.4s' }}></div>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', paddingLeft: '4px' }}>
                  {t.typing}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Replies Panel */}
          <div
            className="chat-scroll-bar"
            style={{
              padding: '10px 16px',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              background: 'rgba(0, 0, 0, 0.01)',
              whiteSpace: 'nowrap'
            }}
          >
            {quickReplies.map((reply, index) => (
              <button
                key={index}
                className="quick-reply-chip"
                onClick={() => handleSend(reply.query)}
                style={{ flexShrink: 0 }}
              >
                {/* Wrap in div to bypass global index.css text styles */}
                <div style={{ color: 'var(--primary)', fontWeight: '600' }}>
                  {reply.text}
                </div>
              </button>
            ))}
          </div>

          {/* Input Panel */}
          <div
            style={{
              padding: '16px',
              display: 'flex',
              gap: '10px',
              alignItems: 'center',
              borderTop: '1px solid var(--border-color)',
              background: 'var(--bg-card)'
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={t.placeholder}
              disabled={isTyping}
              style={{
                flex: 1,
                padding: '12px 16px',
                borderRadius: '24px',
                border: '1px solid var(--border-color)',
                outline: 'none',
                fontSize: '0.9rem',
                background: 'rgba(0, 0, 0, 0.02)',
                color: 'var(--text-primary)',
                transition: 'all 0.2s'
              }}
              onFocus={(e) => {
                e.target.style.background = '#ffffff';
                e.target.style.borderColor = 'var(--primary)';
                e.target.style.boxShadow = '0 0 0 3px hsla(var(--primary-hue), 89%, 60%, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.background = 'rgba(0, 0, 0, 0.02)';
                e.target.style.borderColor = 'var(--border-color)';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: input.trim() && !isTyping 
                  ? 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)' 
                  : 'rgba(0,0,0,0.05)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: input.trim() && !isTyping ? 'pointer' : 'default',
                transition: 'all 0.2s',
                boxShadow: input.trim() && !isTyping ? '0 4px 12px rgba(59, 130, 246, 0.2)' : 'none'
              }}
            >
              <Send size={18} color={input.trim() && !isTyping ? '#ffffff' : 'var(--text-muted)'} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;
