import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { Bot, User, Send, ArrowRight, Loader2, HeartPulse, Activity } from 'lucide-react';

const AiSymptomChecker = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hello! I am your AI Medical Triage Assistant. How are you feeling today? Please describe your symptoms in detail.",
      recommendedTests: []
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: inputText.trim(),
      recommendedTests: []
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const res = await axiosInstance.post('/ai/symptoms', { symptoms: userMsg.text });
      const { reply, recommendedTests } = res.data.data;

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: reply,
        recommendedTests: recommendedTests || []
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'ai',
        text: 'I apologize, but I am having trouble connecting to the medical server right now. Please try again later.',
        recommendedTests: []
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchTest = (testName) => {
    navigate(`/search?q=${encodeURIComponent(testName)}`);
  };

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '800px', margin: '0 auto' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <div style={{ display: 'inline-flex', background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '50%', marginBottom: '16px' }}>
          <HeartPulse size={40} color="var(--primary)" />
        </div>
        <h1 style={{ fontSize: '2.2rem', color: 'var(--text-primary)', marginBottom: '8px', fontWeight: 800 }}>AI Symptom Checker</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Describe your symptoms and get instant lab test recommendations powered by AI.</p>
      </div>

      <div className="glass-card" style={{ 
        height: '600px', 
        display: 'flex', 
        flexDirection: 'column',
        borderRadius: '24px',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        
        {/* Chat Area */}
        <div style={{ 
          flex: 1, 
          padding: '24px', 
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          background: 'var(--bg-dark)'
        }}>
          {messages.map(msg => (
            <div key={msg.id} style={{
              display: 'flex',
              flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              
              <div style={{
                background: msg.sender === 'user' ? 'rgba(59,130,246,0.2)' : 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                color: msg.sender === 'user' ? 'var(--primary)' : 'white',
                padding: '10px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {msg.sender === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>

              <div style={{
                background: msg.sender === 'user' ? 'var(--primary)' : 'var(--bg-card)',
                color: msg.sender === 'user' ? 'white' : 'var(--text-primary)',
                padding: '16px',
                borderRadius: msg.sender === 'user' ? '20px 0px 20px 20px' : '0px 20px 20px 20px',
                maxWidth: '75%',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                border: msg.sender === 'ai' ? '1px solid var(--border-color)' : 'none',
                lineHeight: '1.6'
              }}>
                <div>{msg.text}</div>
                
                {msg.recommendedTests && msg.recommendedTests.length > 0 && (
                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(128,128,128,0.2)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.9 }}>
                      <Activity size={14} /> Recommended Lab Tests:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {msg.recommendedTests.map((test, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSearchTest(test)}
                          style={{
                            background: 'rgba(255,255,255,0.15)',
                            border: '1px solid rgba(255,255,255,0.3)',
                            color: msg.sender === 'user' ? 'white' : 'var(--primary)',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.2s'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                          onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                        >
                          {test} <ArrowRight size={12} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', color: 'white', padding: '10px', borderRadius: '50%', flexShrink: 0 }}>
                <Bot size={20} />
              </div>
              <div style={{ background: 'var(--bg-card)', padding: '16px 24px', borderRadius: '0px 20px 20px 20px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Loader2 size={18} className="spin" color="var(--primary)" />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>AI is analyzing symptoms...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ 
          padding: '20px', 
          background: 'var(--bg-card)',
          borderTop: '1px solid var(--border-color)'
        }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '12px', position: 'relative' }}>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="E.g., I have been feeling very tired lately and have a mild fever..."
              disabled={loading}
              style={{
                flex: 1,
                background: 'var(--bg-dark)',
                border: '1px solid var(--border-color)',
                borderRadius: '30px',
                padding: '16px 24px',
                color: 'var(--text-primary)',
                outline: 'none',
                fontSize: '1rem',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
              }}
            />
            <button 
              type="submit"
              disabled={!inputText.trim() || loading}
              style={{
                background: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '30px',
                padding: '0 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontWeight: 600,
                cursor: (inputText.trim() && !loading) ? 'pointer' : 'not-allowed',
                opacity: (inputText.trim() && !loading) ? 1 : 0.6,
                transition: 'all 0.2s'
              }}
            >
              <span>Ask AI</span>
              <Send size={18} />
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Disclaimer: This is an AI assistant and does not provide professional medical advice. Always consult a certified doctor.
          </div>
        </div>

      </div>
    </div>
  );
};

export default AiSymptomChecker;
