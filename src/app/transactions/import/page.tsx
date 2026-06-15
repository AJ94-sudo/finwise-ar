'use client';

import { useState, useRef, useCallback } from 'react';
import {
  Upload, ClipboardPaste, CheckCircle, Trash2,
  ChevronDown, AlertCircle, FileText, Sparkles,
  ArrowRight, RotateCcw, ScanLine
} from 'lucide-react';
import Link from 'next/link';

// ─── Types ────────────────────────────────────────────────────────────────────
type Category = 'needs' | 'wants' | 'savings' | 'uncategorized';

interface ParsedTx {
  txDate:      string;
  description: string;
  amount:      number;
  category:    Category;
  source:      string;
  _key:        string;
}

// ─── Auto-Classifier ─────────────────────────────────────────────────────────
const WANTS_KW  = ['كافيه','قهوة','coffee','lavazza','starbucks','tim horton','مطعم','restaurant','برغر','burger','بيتزا','pizza','سينما','cinema','netflix','spotify','apple','google play','stcpay','رسوم اشتراك','اشتراك','noon','namshi','games','لعب','ترفيه','شوكولا','حلويات','زارا','shopping'];
const NEEDS_KW  = ['سداد','كهرباء','electricity','مياه','water','نقاء','saco','ساكو','صيدلية','pharmacy','دواء','مستشفى','hospital','محطة','وقود','fuel','بنزين','aramco','shell','total','تموينات','بقالة','grocery','hypermarket','carrefour','panda','lulu','إيجار','rent','قسط','installment','تأمين','insurance','هاتف','stc','mobily','zain'];
const SAVINGS_KW = ['ادخار','saving','استثمار','invest','صندوق','fund','راتب','salary'];

function classify(desc: string): Category {
  const d = desc.toLowerCase();
  if (WANTS_KW.some(k   => d.includes(k))) return 'wants';
  if (NEEDS_KW.some(k   => d.includes(k))) return 'needs';
  if (SAVINGS_KW.some(k => d.includes(k))) return 'savings';
  return 'uncategorized';
}

function toISODate(raw: string): string {
  const parts = raw.split(/[-/]/);
  if (parts.length !== 3) return raw;
  if (parts[0].length === 4) return `${parts[0]}-${parts[1].padStart(2,'0')}-${parts[2].padStart(2,'0')}`;
  return `${parts[2]}-${parts[1].padStart(2,'0')}-${parts[0].padStart(2,'0')}`;
}

// ─── CSV Parser ───────────────────────────────────────────────────────────────
function parseCSV(text: string): ParsedTx[] {
  const lines = text.trim().split('\n').filter(l => l.trim());
  if (lines.length < 2) return [];
  const rows: ParsedTx[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].match(/(".*?"|[^,\t]+)(?=[,\t]|$)/g)?.map(c => c.replace(/^"|"$/g,'').trim()) ?? lines[i].split(/[,\t]/).map(c => c.trim());
    if (cols.length < 2) continue;
    const dateRaw = cols.find(c => /\d{2,4}[-/]\d{2}[-/]\d{2,4}/.test(c)) ?? '';
    const txDate  = dateRaw ? toISODate(dateRaw) : new Date().toISOString().slice(0,10);
    const textCols = cols.filter(c => c !== dateRaw && !/^-?[\d,.]+$/.test(c.replace(/,/g,'')));
    const description = textCols.sort((a,b) => b.length - a.length)[0] ?? cols[1] ?? '';
    const numCols = cols.filter(c => /^-?[\d,.]+$/.test(c.replace(/,/g,''))).map(c => parseFloat(c.replace(/,/g,''))).filter(n => !isNaN(n));
    const amount = numCols.length >= 2 ? (numCols[0] !== 0 ? -Math.abs(numCols[0]) : Math.abs(numCols[1])) : numCols[0] ?? 0;
    if (!description || amount === 0) continue;
    rows.push({ txDate, description, amount, category: classify(description), source: 'csv', _key: `${i}-${Math.random()}` });
  }
  return rows;
}

// ─── Paste Parser ─────────────────────────────────────────────────────────────
function parsePaste(text: string): ParsedTx[] {
  const lines = text.trim().split('\n').filter(l => l.trim());
  const rows: ParsedTx[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const amountMatch = line.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:ر\.س|SAR|ريال)?/);
    if (!amountMatch) continue;
    const amount = parseFloat(amountMatch[1].replace(/,/g,''));
    if (isNaN(amount) || amount === 0) continue;
    const dateMatch = line.match(/(\d{4}[-/]\d{2}[-/]\d{2}|\d{2}[-/]\d{2}[-/]\d{4})/);
    const txDate = dateMatch ? toISODate(dateMatch[1]) : new Date().toISOString().slice(0,10);
    const description = line.replace(amountMatch[0],'').replace(dateMatch?.[0] ?? '','').replace(/\s+/g,' ').trim();
    if (!description) continue;
    rows.push({ txDate, description, amount: -Math.abs(amount), category: classify(description), source: 'paste', _key: `${i}-${Math.random()}` });
  }
  return rows;
}

// ─── Category Meta ────────────────────────────────────────────────────────────
const CAT: Record<Category, { label: string; color: string; bg: string; icon: string }> = {
  needs:        { label: 'أساسيات',  color: '#10b981', bg: 'rgba(16,185,129,0.12)',  icon: '🏠' },
  wants:        { label: 'كماليات',  color: '#6366f1', bg: 'rgba(99,102,241,0.12)',  icon: '🎭' },
  savings:      { label: 'ادخار',    color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  icon: '💎' },
  uncategorized:{ label: 'غير مصنف', color: '#6b7280', bg: 'rgba(107,114,128,0.10)', icon: '❓' },
};

const FMT = (n: number) => Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ر.س';

// ═══════════════════════════════════════════════════════════════════════════════
export default function ImportPage() {
  const [step, setStep]             = useState<'input' | 'preview' | 'done'>('input');
  const [inputMode, setInputMode]   = useState<'ai' | 'paste' | 'csv'>('ai');
  const [pasteText, setPasteText]   = useState('');
  const [rows, setRows]             = useState<ParsedTx[]>([]);
  const [saving, setSaving]         = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [dragOver, setDragOver]     = useState(false);
  const csvFileRef = useRef<HTMLInputElement>(null);
  const aiFileRef  = useRef<HTMLInputElement>(null);

  // Totals
  const totalExp  = rows.reduce((s,r) => s + Math.abs(r.amount), 0);
  const byCategory = (['needs','wants','savings','uncategorized'] as Category[]).map(cat => ({
    cat,
    count: rows.filter(r => r.category === cat).length,
    total: rows.filter(r => r.category === cat).reduce((s,r) => s + Math.abs(r.amount), 0),
  }));

  const handleCSVFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target?.result as string;
      const parsed = parseCSV(text);
      if (!parsed.length) { alert('لم يُتعرف على أي عمليات في الملف. تأكد من صيغة CSV.'); return; }
      setRows(parsed); setStep('preview');
    };
    reader.readAsText(file, 'utf-8');
  }, []);

  const handleAIFile = useCallback(async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert('حجم الملف كبير جداً. الحد الأقصى 5 ميجابايت.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setIsScanning(true);
      try {
        const res = await fetch('/api/parse-bank-statement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileBase64: base64 }),
        });
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.error || 'فشل التحليل');
        if (!Array.isArray(data) || data.length === 0) throw new Error('لم يتم العثور على عمليات في هذا الملف');

        const parsed: ParsedTx[] = data.map((tx: any, i: number) => ({
          txDate: tx.txDate || new Date().toISOString().slice(0,10),
          description: tx.description || 'بدون وصف',
          amount: parseFloat(tx.amount) || 0,
          category: classify(tx.description || ''),
          source: 'ai_pdf',
          _key: `ai-${i}-${Math.random()}`
        })).filter(tx => tx.amount !== 0);

        setRows(parsed);
        setStep('preview');
      } catch (err: any) {
        alert('خطأ: ' + err.message);
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleCSVDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.csv')) handleCSVFile(file);
  };

  const handleAIDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleAIFile(file);
  };

  const parsePasteClick = () => {
    const parsed = parsePaste(pasteText);
    if (!parsed.length) { alert('لم يُتعرف على أي عمليات. تأكد من وجود أرقام ووصف في كل سطر.'); return; }
    setRows(parsed); setStep('preview');
  };

  const updateCategory = (key: string, cat: Category) =>
    setRows(prev => prev.map(r => r._key === key ? { ...r, category: cat } : r));

  const removeRow = (key: string) =>
    setRows(prev => prev.filter(r => r._key !== key));

  const commit = async () => {
    setSaving(true);
    try {
      const payload = rows.map(({ _key, ...r }) => r);
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      const { count } = await res.json();
      setSavedCount(count); setStep('done');
    } catch (e) {
      alert('فشل الحفظ: ' + String(e));
    } finally {
      setSaving(false);
    }
  };

  const reset = () => { setStep('input'); setRows([]); setPasteText(''); setSavedCount(0); };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="page-wrap space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title g-text">استيراد العمليات البنكية</h1>
          <p className="page-subtitle">رفع CSV أو PDF كشف حساب — تصنيف آلي ذكي بالعربية والإنجليزية</p>
        </div>
        <Link href="/" className="btn btn-ghost btn-sm">
          <ArrowRight size={15} /> لوحة التحكم
        </Link>
      </div>

      {/* ═══ Step 1: Input ═══════════════════════════════════════════════════ */}
      {step === 'input' && (
        <div className="space-y-5 slide-up">

          {/* Mode Tabs */}
          <div className="tab-list" style={{ width: 'fit-content' }}>
            <button className={`tab-btn ${inputMode === 'ai' ? 'active' : ''}`} onClick={() => setInputMode('ai')}>
              <Sparkles size={14} style={{ display:'inline', marginLeft: 6, color: inputMode === 'ai' ? 'var(--emerald)' : 'inherit' }} /> ذكي (PDF/صور)
            </button>
            <button className={`tab-btn ${inputMode === 'paste' ? 'active' : ''}`} onClick={() => setInputMode('paste')}>
              <ClipboardPaste size={14} style={{ display:'inline', marginLeft: 6 }} /> لصق نص
            </button>
            <button className={`tab-btn ${inputMode === 'csv' ? 'active' : ''}`} onClick={() => setInputMode('csv')}>
              <Upload size={14} style={{ display:'inline', marginLeft: 6 }} /> رفع CSV
            </button>
          </div>

          {/* AI PDF/Image Upload */}
          {inputMode === 'ai' && (
            <div
              className="glass p-10 text-center"
              style={{
                border: `2px dashed ${dragOver ? 'var(--emerald)' : 'var(--border)'}`,
                borderRadius: 24,
                background: dragOver ? 'var(--emerald-dim)' : 'var(--bg-card)',
                cursor: isScanning ? 'wait' : 'pointer',
                transition: 'all 0.15s',
              }}
              onDragOver={e => { e.preventDefault(); if (!isScanning) setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={!isScanning ? handleAIDrop : undefined}
              onClick={() => !isScanning && aiFileRef.current?.click()}
            >
              <input ref={aiFileRef} type="file" accept=".pdf,image/*" style={{ display:'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) handleAIFile(f); }} />
              
              {isScanning ? (
                <>
                  <div className="icon-box icon-box-lg icon-box-emerald rounded-2xl mx-auto mb-4" style={{ animation: 'pulse 1s infinite' }}>
                    <ScanLine size={24}/>
                  </div>
                  <div className="font-bold text-primary text-lg mb-2">الذكاء الاصطناعي يقرأ الملف...</div>
                  <div className="text-sm text-muted mb-4">يستخرج العمليات، التواريخ، المبالغ، ويقوم بتصنيفها</div>
                </>
              ) : (
                <>
                  <div className="icon-box icon-box-lg icon-box-emerald rounded-2xl mx-auto mb-4" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>
                    <Sparkles size={24}/>
                  </div>
                  <div className="font-bold text-primary text-lg mb-2">
                    {dragOver ? 'أفلت الملف هنا...' : 'اسحب كشف الحساب (PDF) أو اضغط للرفع'}
                  </div>
                  <div className="text-sm text-muted mb-4">يقوم الذكاء الاصطناعي بقراءة واستخراج جميع العمليات تلقائياً</div>
                  <div className="flex items-center justify-center gap-2 text-xs text-muted">
                    <FileText size={13}/><span>يدعم PDF وصور الكشوفات (حتى 5MB)</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Paste */}
          {inputMode === 'paste' && (
            <div className="glass p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="icon-box icon-box-md icon-box-indigo rounded-xl"><ClipboardPaste size={20}/></div>
                <div>
                  <div className="font-bold text-primary">لصق العمليات مباشرة</div>
                  <div className="text-xs text-muted">سطر واحد لكل عملية — المحرك يتعرف تلقائياً على التاريخ والمبلغ</div>
                </div>
              </div>
              <textarea
                rows={12}
                className="w-full"
                placeholder={`مثال:\n2026-06-01  Lavazza Coffee  85\n2026-06-02  سداد فاتورة الكهرباء  320\n2026-06-03  مطعم البيك  215.50\n2026-06-04  stcpay Netflix  65`}
                value={pasteText}
                onChange={e => setPasteText(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: '0.85rem', resize: 'vertical', minHeight: 220 }}
              />
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div className="text-xs text-muted">
                  <Sparkles size={12} style={{ display:'inline', marginLeft: 4, color: 'var(--emerald)' }}/>
                  70+ كلمة مفتاحية عربية/إنجليزية للتصنيف الآلي
                </div>
                <button className="btn btn-primary" onClick={parsePasteClick} disabled={!pasteText.trim()}>
                  <Sparkles size={15}/> تحليل وتصنيف
                </button>
              </div>
            </div>
          )}

          {/* CSV Drop */}
          {inputMode === 'csv' && (
            <div
              className="glass p-10 text-center"
              style={{
                border: `2px dashed ${dragOver ? 'var(--emerald)' : 'var(--border)'}`,
                borderRadius: 24,
                background: dragOver ? 'var(--emerald-dim)' : 'var(--bg-card)',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleCSVDrop}
              onClick={() => csvFileRef.current?.click()}
            >
              <input ref={csvFileRef} type="file" accept=".csv" style={{ display:'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) handleCSVFile(f); }} />
              <div className="icon-box icon-box-lg icon-box-emerald rounded-2xl mx-auto mb-4">
                <Upload size={24}/>
              </div>
              <div className="font-bold text-primary text-lg mb-2">
                {dragOver ? 'أفلت الملف هنا...' : 'اسحب ملف CSV أو اضغط للاختيار'}
              </div>
              <div className="text-sm text-muted mb-4">يدعم IBAN، SNB، الراجحي، الإنماء وجميع صيغ CSV القياسية</div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted">
                <FileText size={13}/><span>CSV فقط · بدون حد للحجم</span>
              </div>
            </div>
          )}

          {/* Category reference cards */}
          <div className="grid-auto-4">
            {(Object.entries(CAT) as [Category, typeof CAT[Category]][]).map(([cat, meta]) => (
              <div key={cat} className="glass-sm p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <span>{meta.icon}</span>
                  <span className="text-sm font-bold" style={{ color: meta.color }}>{meta.label}</span>
                </div>
                <div className="text-xs text-muted leading-relaxed">
                  {cat === 'needs' && 'سداد، كهرباء، صيدلية، وقود، إيجار'}
                  {cat === 'wants' && 'كافيه، مطعم، Netflix، تسوق'}
                  {cat === 'savings' && 'ادخار، استثمار، صندوق'}
                  {cat === 'uncategorized' && 'ما لم يُتعرف عليه — يمكن تعديله'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ Step 2: Preview Table ══════════════════════════════════════════ */}
      {step === 'preview' && (
        <div className="space-y-5 slide-up">

          {/* Summary bar */}
          <div className="glass-hero p-6">
            <div className="flex items-center justify-between flex-wrap gap-5">
              <div>
                <div className="label mb-1">العمليات المستخرجة</div>
                <div className="num-lg g-text-emerald">{rows.length} عملية</div>
                <div className="text-sm text-muted mt-1">إجمالي: {FMT(totalExp)}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {byCategory.filter(b => b.count > 0).map(b => (
                  <div key={b.cat} className="flex items-center gap-2 px-3 py-2 rounded-xl"
                    style={{ background: CAT[b.cat as Category].bg, border: `1px solid ${CAT[b.cat as Category].color}30` }}>
                    <span>{CAT[b.cat as Category].icon}</span>
                    <span className="text-xs font-bold" style={{ color: CAT[b.cat as Category].color }}>
                      {CAT[b.cat as Category].label}
                    </span>
                    <span className="text-xs text-muted">{b.count} — {FMT(b.total)}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button className="btn btn-ghost btn-sm" onClick={reset}><RotateCcw size={14}/> إعادة</button>
                <button className="btn btn-primary" onClick={commit} disabled={saving || !rows.length}>
                  {saving ? 'جارٍ الحفظ...' : <><CheckCircle size={15}/> اعتماد وحفظ ({rows.length})</>}
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="fw-table">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>الوصف</th>
                    <th style={{ textAlign: 'center' }}>المبلغ</th>
                    <th>التصنيف المقترح</th>
                    <th style={{ width: 48 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(row => {
                    const meta = CAT[row.category];
                    return (
                      <tr key={row._key}>
                        <td>
                          <span className="text-xs text-muted" style={{ fontFamily: 'monospace' }}>{row.txDate}</span>
                        </td>
                        <td style={{ maxWidth: 320 }}>
                          <div className="text-sm text-primary truncate" title={row.description}>{row.description}</div>
                        </td>
                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <span className="text-sm font-bold"
                            style={{ color: row.amount < 0 ? 'var(--negative)' : 'var(--positive)' }}>
                            {row.amount < 0 ? '- ' : '+ '}{FMT(row.amount)}
                          </span>
                        </td>
                        <td>
                          <div style={{ position: 'relative', display: 'inline-block' }}>
                            <select
                              value={row.category}
                              onChange={e => updateCategory(row._key, e.target.value as Category)}
                              style={{
                                appearance: 'none',
                                background: meta.bg,
                                color: meta.color,
                                border: `1px solid ${meta.color}40`,
                                borderRadius: 8,
                                padding: '0.32rem 1.8rem 0.32rem 0.75rem',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                minWidth: 120,
                                width: 'auto',
                              }}>
                              {(Object.entries(CAT) as [Category, typeof CAT[Category]][]).map(([k, v]) => (
                                <option key={k} value={k}>{v.icon} {v.label}</option>
                              ))}
                            </select>
                            <ChevronDown size={12} style={{
                              position: 'absolute', left: 8, top: '50%',
                              transform: 'translateY(-50%)', color: meta.color, pointerEvents: 'none',
                            }}/>
                          </div>
                        </td>
                        <td>
                          <button className="btn btn-danger btn-icon btn-sm" onClick={() => removeRow(row._key)}>
                            <Trash2 size={13}/>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!rows.length && (
                <div className="empty-state">
                  <AlertCircle size={28} style={{ opacity: 0.3 }}/>
                  <p>لا توجد عمليات — حُذفت جميعها</p>
                </div>
              )}
            </div>
          </div>

          {/* Sticky bottom bar */}
          {rows.length > 0 && (
            <div className="glass-sm p-4 flex items-center justify-between"
              style={{ position: 'sticky', bottom: 24, zIndex: 10 }}>
              <div className="text-sm text-muted">
                <span className="font-bold text-primary">{rows.length}</span> عملية جاهزة
              </div>
              <button className="btn btn-primary" onClick={commit} disabled={saving}>
                {saving ? 'جارٍ الحفظ...' : <><CheckCircle size={15}/> اعتماد وحفظ</>}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ═══ Step 3: Done ════════════════════════════════════════════════════ */}
      {step === 'done' && (
        <div className="glass-hero p-12 text-center slide-up">
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>✅</div>
          <h2 className="text-2xl font-extrabold text-primary mb-2">تم الاعتماد بنجاح!</h2>
          <p className="text-secondary mb-1">
            تم حفظ <span className="font-bold g-text-emerald">{savedCount}</span> عملية في قاعدة البيانات
          </p>
          <p className="text-muted text-sm mb-8">يمكنك الآن مراجعتها في تقارير الميزانية</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button className="btn btn-secondary" onClick={reset}><Upload size={15}/> استيراد مجموعة أخرى</button>
            <Link href="/budget" className="btn btn-primary"><ArrowRight size={15}/> عرض الميزانية</Link>
          </div>
        </div>
      )}
    </div>
  );
}
