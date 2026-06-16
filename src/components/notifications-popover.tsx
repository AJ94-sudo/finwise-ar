'use client';

import { useState, useEffect } from 'react';
import { Bell, Check, Info, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

type Notification = {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link: string | null;
  createdAt: string;
};

export function NotificationsPopover() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (Array.isArray(data)) setNotifications(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const markAllAsRead = async () => {
    await fetch('/api/notifications', { method: 'PUT', body: JSON.stringify({ action: 'mark_all_read' }) });
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const markAsRead = async (id: number) => {
    await fetch('/api/notifications', { method: 'PUT', body: JSON.stringify({ id }) });
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div style={{ position: 'relative' }}>
      <button 
        className="btn-theme" 
        onClick={() => setOpen(!open)}
        style={{ position: 'relative' }}
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: -2, right: -2, background: '#f43f5e', color: '#fff',
            fontSize: '0.6rem', fontWeight: 800, width: 14, height: 14, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', top: 'calc(100% + 15px)', right: -10, width: 320,
            background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 12,
            boxShadow: '0 10px 40px rgba(0,0,0,0.3)', zIndex: 50, overflow: 'hidden',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)'
          }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>الإشعارات</span>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Check size={12} /> تحديد الكل كمقروء
                </button>
              )}
            </div>
            
            <div style={{ maxHeight: 350, overflowY: 'auto' }}>
              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>جار التحميل...</div>
              ) : notifications.length === 0 ? (
                <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <Bell size={24} style={{ margin: '0 auto 0.5rem', opacity: 0.2 }} />
                  لا توجد إشعارات جديدة
                </div>
              ) : (
                notifications.map(n => {
                  const Icon = n.type === 'system' ? ShieldAlert : n.type === 'warning' ? AlertTriangle : n.type === 'success' ? CheckCircle : Info;
                  const color = n.type === 'system' ? '#f43f5e' : n.type === 'warning' ? '#fbbf24' : n.type === 'success' ? '#34d399' : '#60a5fa';
                  
                  return (
                    <div 
                      key={n.id} 
                      onClick={() => !n.isRead && markAsRead(n.id)}
                      style={{ 
                        padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.75rem',
                        background: n.isRead ? 'transparent' : 'rgba(99,102,241,0.03)',
                        cursor: 'pointer', transition: 'background 0.2s'
                      }}
                    >
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${color}15`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={14} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: n.isRead ? 600 : 800, color: 'var(--text-primary)', marginBottom: 2 }}>
                          {n.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                          {n.message}
                        </div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', opacity: 0.7, marginTop: 4 }}>
                          {n.createdAt.replace('T', ' ')}
                        </div>
                      </div>
                      {!n.isRead && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1', marginTop: 10, flexShrink: 0 }} />}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
