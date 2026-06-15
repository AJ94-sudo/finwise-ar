'use client';

import { useState } from 'react';
import { UploadCloud, ScanLine, FileText, CheckCircle2, Receipt, AlertCircle } from 'lucide-react';

export default function ScannerPage() {
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success'>('idle');

  const handleUpload = () => {
    setStatus('scanning');
    setTimeout(() => {
      setStatus('success');
    }, 2500); // simulate AI scan time
  };

  const reset = () => setStatus('idle');

  return (
    <div className="page-wrap" style={{ maxWidth: 800 }}>
      {/* Header */}
      <header style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, borderRadius: 20, background: 'var(--accent-glow)', color: 'var(--accent)', marginBottom: '1rem' }}>
          <ScanLine size={32} />
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>المسح الذكي للفواتير</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: 400, margin: '0 auto' }}>قم برفع صورة الفاتورة وسيتكفل الذكاء الاصطناعي باستخراج القيمة والتاريخ وتصنيفها تلقائياً.</p>
      </header>

      {/* Upload Area */}
      {status === 'idle' && (
        <div 
          onClick={handleUpload}
          className="card" 
          style={{ 
            border: '2px dashed var(--border-focus)', 
            padding: '4rem 2rem', 
            textAlign: 'center', 
            cursor: 'pointer',
            background: 'var(--accent-dim)',
            transition: 'all 0.2s ease'
          }}
        >
          <UploadCloud size={48} style={{ color: 'var(--accent)', margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>اضغط لرفع الفاتورة أو اسحبها هنا</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>يدعم JPG, PNG, PDF (حتى 5MB)</p>
        </div>
      )}

      {/* Scanning Animation */}
      {status === 'scanning' && (
        <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'var(--accent)', animation: 'scan 1.5s ease-in-out infinite alternate', boxShadow: '0 0 15px var(--accent)' }} />
          <ScanLine size={48} style={{ color: 'var(--accent)', margin: '0 auto 1.5rem auto', animation: 'pulse 1s infinite' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>يتم الآن تحليل الفاتورة...</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>يستخرج الذكاء الاصطناعي المتجر والمبلغ، لحظات من فضلك.</p>
          <style>{`
            @keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
            @keyframes pulse { 0% { opacity: 0.5; transform: scale(0.95); } 50% { opacity: 1; transform: scale(1.05); } 100% { opacity: 0.5; transform: scale(0.95); } }
          `}</style>
        </div>
      )}

      {/* Success Result */}
      {status === 'success' && (
        <div className="card" style={{ padding: '2.5rem', animation: 'fadeIn 0.5s ease-out' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
            <CheckCircle2 size={36} style={{ color: 'var(--positive)' }} />
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>تم الاستخراج بنجاح</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>تم التعرف على البيانات وتصنيفها.</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ background: 'var(--bg-elevated)', padding: '1.25rem', borderRadius: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>المتجر / الجهة</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>جرير (Jarir Bookstore)</div>
            </div>
            <div style={{ background: 'var(--bg-elevated)', padding: '1.25rem', borderRadius: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>المبلغ الإجمالي</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>450.00 ر.س</div>
            </div>
            <div style={{ background: 'var(--bg-elevated)', padding: '1.25rem', borderRadius: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>التصنيف المقترح (AI)</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--info)' }}>تعليم ومكتبة</div>
            </div>
            <div style={{ background: 'var(--bg-elevated)', padding: '1.25rem', borderRadius: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>التاريخ</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>15 يونيو 2026</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button style={{ flex: 1, padding: '1rem', background: 'var(--text-primary)', color: 'var(--bg-base)', border: 'none', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: '1rem' }}>
              اعتماد الفاتورة للميزانية
            </button>
            <button onClick={reset} style={{ padding: '1rem', background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: '1rem' }}>
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
