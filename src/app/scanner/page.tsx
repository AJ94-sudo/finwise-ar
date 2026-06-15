'use client';

import { useState, useRef } from 'react';
import { UploadCloud, ScanLine, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface ScanResult {
  storeName: string;
  totalAmount: number;
  date: string;
  category: string;
}

export default function ScannerPage() {
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setStatus('error');
      setErrorMsg('حجم الصورة كبير جداً. الحد الأقصى 5 ميجابايت.');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setPreview(base64);
      await processImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (base64: string) => {
    setStatus('scanning');
    try {
      const res = await fetch('/api/scanner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64 }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'فشل تحليل الصورة');
      }

      setResult(data);
      setStatus('success');
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.message);
    }
  };

  const reset = () => {
    setStatus('idle');
    setResult(null);
    setPreview(null);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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
          onClick={() => fileInputRef.current?.click()}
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
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            style={{ display: 'none' }} 
          />
          <UploadCloud size={48} style={{ color: 'var(--accent)', margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>اضغط لرفع الفاتورة أو التقاط صورة</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>يدعم JPG, PNG (حتى 5MB)</p>
        </div>
      )}

      {/* Scanning Animation */}
      {status === 'scanning' && (
        <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'var(--accent)', animation: 'scan 1.5s ease-in-out infinite alternate', boxShadow: '0 0 15px var(--accent)' }} />
          
          {preview && (
            <img src={preview} alt="Receipt preview" style={{ maxWidth: '150px', maxHeight: '200px', objectFit: 'cover', borderRadius: '8px', margin: '0 auto 1.5rem auto', opacity: 0.5 }} />
          )}
          {!preview && <ScanLine size={48} style={{ color: 'var(--accent)', margin: '0 auto 1.5rem auto', animation: 'pulse 1s infinite' }} />}
          
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>يتم الآن تحليل الفاتورة بالذكاء الاصطناعي...</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>يستخرج الذكاء الاصطناعي المتجر والمبلغ، لحظات من فضلك.</p>
          <style>{`
            @keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
            @keyframes pulse { 0% { opacity: 0.5; transform: scale(0.95); } 50% { opacity: 1; transform: scale(1.05); } 100% { opacity: 0.5; transform: scale(0.95); } }
          `}</style>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <AlertCircle size={48} style={{ color: 'var(--negative)', margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>عذراً، حدث خطأ</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>{errorMsg}</p>
          <button onClick={reset} className="btn btn-secondary">حاول مرة أخرى</button>
        </div>
      )}

      {/* Success Result */}
      {status === 'success' && result && (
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
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{result.storeName}</div>
            </div>
            <div style={{ background: 'var(--bg-elevated)', padding: '1.25rem', borderRadius: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>المبلغ الإجمالي</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{result.totalAmount.toLocaleString()} ر.س</div>
            </div>
            <div style={{ background: 'var(--bg-elevated)', padding: '1.25rem', borderRadius: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>التصنيف المقترح (AI)</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--info)' }}>{result.category}</div>
            </div>
            <div style={{ background: 'var(--bg-elevated)', padding: '1.25rem', borderRadius: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>التاريخ</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{result.date}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {/* The user can add this to their budget via /budget or similar */}
            <Link href="/budget" style={{ flex: 1, textAlign: 'center', padding: '1rem', background: 'var(--text-primary)', color: 'var(--bg-base)', textDecoration: 'none', borderRadius: 12, fontWeight: 700, fontSize: '1rem' }}>
              اعتماد وإضافة للميزانية
            </Link>
            <button onClick={reset} style={{ padding: '1rem', background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: '1rem' }}>
              إلغاء ومسح فاتورة أخرى
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
