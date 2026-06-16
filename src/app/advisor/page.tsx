'use client';
import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
}

export default function AdvisorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.content, history: messages })
      });
      const data = await res.json();
      
      if (data.reply) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: data.reply }]);
      } else if (data.error) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: 'عذراً: ' + data.error }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: 'حدث خطأ في الاتصال بالخادم.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap space-y-4" style={{ height: 'calc(100vh - 40px)', display: 'flex', flexDirection: 'column' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={24} style={{ color: '#8b5cf6' }} /> المستشار المالي الذكي
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>مساعدك المالي المدعوم بالذكاء الاصطناعي مطلع على وضعك المالي لتقديم أفضل النصائح.</p>
      </div>

      <div style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {/* Chat History */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Bot size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>كيف يمكنني مساعدتك اليوم؟</p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>اسألني عن ميزانيتك، كيفية سداد الديون، أو أفكار للادخار.</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', gap: '1rem', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                <div style={{ 
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'user' ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#1f2937',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
                }}>
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>
                <div style={{ 
                  background: msg.role === 'user' ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'var(--bg-body)', 
                  color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                  padding: '0.85rem 1.25rem', borderRadius: 16, maxWidth: '80%',
                  borderTopLeftRadius: msg.role === 'model' ? 0 : 16,
                  borderTopRightRadius: msg.role === 'user' ? 0 : 16,
                  fontSize: '0.9rem', lineHeight: 1.6, whiteSpace: 'pre-wrap'
                }}>
                  {msg.content}
                </div>
              </div>
            ))
          )}
          {loading && (
             <div style={{ display: 'flex', gap: '1rem' }}>
             <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#1f2937', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><Bot size={18} /></div>
             <div style={{ background: 'var(--bg-body)', padding: '0.85rem 1.25rem', borderRadius: 16, borderTopLeftRadius: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
               جارٍ التفكير...
             </div>
           </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', background: 'var(--bg-body)' }}>
          <form onSubmit={e => { e.preventDefault(); sendMessage(); }} style={{ display: 'flex', gap: '0.75rem' }}>
            <input 
              type="text" 
              className="fw-input" 
              style={{ flex: 1, borderRadius: 99, padding: '0.75rem 1.25rem' }} 
              placeholder="اكتب رسالتك هنا..." 
              value={input} 
              onChange={e => setInput(e.target.value)}
              disabled={loading}
            />
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ borderRadius: 99, width: 46, height: 46, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              disabled={loading || !input.trim()}
            >
              <Send size={18} style={{ transform: 'rotate(180deg)' }} />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
