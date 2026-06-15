'use client';
import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Zap, Sparkles, X } from 'lucide-react';
import { usePathname } from 'next/navigation';

interface Msg {
  role: 'user' | 'bot';
  content: string;
}

const SUGGESTIONS = [
  'هل يمكنني أخذ قرض؟',
  'كيف أقسم راتبي؟',
  'أفضل طريقة لسداد ديوني؟'
];

export function FloatingAdvisor() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'bot', content: 'أهلاً بك! أنا المستشار المالي الذكي. لقد قرأت بياناتك. كيف أساعدك اليوم؟ 😊' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close when navigating
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: 'bot', content: `عذراً، حدث خطأ: ${data.error || 'غير معروف'}` }]);
      }
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'bot', content: `عذراً، حدث خطأ في الاتصال: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="print:hidden">
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '24px',
          zIndex: 9999,
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #6366f1, #a855f7)',
          boxShadow: '0 10px 25px -5px rgba(99,102,241,0.5), 0 8px 10px -6px rgba(99,102,241,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          cursor: 'pointer',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        {isOpen ? <X size={24} color="white" /> : (
          <div style={{ position: 'relative', display: 'flex' }}>
            <Bot size={26} color="white" />
            <div style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              width: '12px',
              height: '12px',
              backgroundColor: '#ef4444',
              borderRadius: '50%',
              border: '2px solid #0d0d0d',
              animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            }}></div>
          </div>
        )}
      </button>

      {/* Popover Chat Window */}
      {isOpen && (
        <div 
          className="slide-up"
          style={{
            position: 'fixed',
            bottom: '90px',
            left: '24px',
            zIndex: 9998,
            width: '360px',
            height: '550px',
            maxHeight: 'calc(100vh - 120px)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-elevated)',
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Bot size={18} color="#fff" />
            </div>
            <div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                المستشار الذكي 
                <span style={{
                  background: 'rgba(99,102,241,0.15)',
                  color: '#818cf8',
                  fontSize: '0.6rem',
                  padding: '2px 6px',
                  borderRadius: '99px',
                  textTransform: 'uppercase'
                }}>BETA</span>
              </h3>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px', marginBottom: 0 }}>مساعدك المالي الشخصي</p>
            </div>
          </div>

          {/* Chat Area */}
          <div 
            ref={scrollRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              background: 'var(--bg-base)'
            }}
          >
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                display: 'flex',
                gap: '12px',
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
              }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '4px',
                  background: msg.role === 'user' ? 'var(--bg-elevated)' : 'rgba(99,102,241,0.1)',
                  border: msg.role === 'user' ? 'none' : '1px solid rgba(99,102,241,0.2)',
                }}>
                  {msg.role === 'user' ? <User size={14} color="var(--text-muted)"/> : <Zap size={14} color="#6366f1"/>}
                </div>
                <div style={{
                  padding: '12px 14px',
                  borderRadius: '16px',
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  maxWidth: '85%',
                  whiteSpace: 'pre-wrap',
                  borderTopRightRadius: msg.role === 'user' ? '4px' : '16px',
                  borderTopLeftRadius: msg.role === 'bot' ? '4px' : '16px',
                  background: msg.role === 'user' ? 'var(--bg-elevated)' : 'var(--bg-card)',
                  color: 'var(--text-primary)',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '4px',
                  background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
                }}>
                  <Zap size={14} color="#6366f1"/>
                </div>
                <div style={{
                  padding: '12px 14px', borderRadius: '16px', borderTopLeftRadius: '4px',
                  background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', gap: '6px', alignItems: 'center'
                }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#818cf8', animation: 'pulse 1s infinite' }} />
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#818cf8', animation: 'pulse 1s infinite 0.2s' }} />
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#818cf8', animation: 'pulse 1s infinite 0.4s' }} />
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-elevated)',
          }}>
            {messages.length < 3 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => sendMessage(s)} style={{
                    fontSize: '0.65rem',
                    background: 'var(--bg-card)',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--bg-hover)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'var(--bg-card)'; }}
                  >
                    <Sparkles size={10} color="#fbbf24"/> {s}
                  </button>
                ))}
              </div>
            )}
            
            <form onSubmit={e => { e.preventDefault(); sendMessage(input); }} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input 
                type="text"
                style={{
                  width: '100%',
                  background: 'var(--bg-base)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '12px 12px 12px 48px',
                  fontSize: '0.85rem',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
                onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
                placeholder="اسأل المستشار..."
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={loading}
              />
              <button 
                type="submit" 
                disabled={!input.trim() || loading}
                style={{
                  position: 'absolute',
                  left: '6px',
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: (!input.trim() || loading) ? 'var(--bg-card)' : 'var(--accent)',
                  color: (!input.trim() || loading) ? 'var(--text-muted)' : 'white',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: (!input.trim() || loading) ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s',
                }}
              >
                <Send size={14} style={{ transform: document.documentElement?.dir === 'rtl' ? 'rotate(180deg)' : 'none' }} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
