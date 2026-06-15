import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';
import { cookies } from 'next/headers';

const DB_PATH = path.join(process.cwd(), 'finwise.db');

async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('fw_session')?.value;
  if (!token) return 1;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.userId || 1;
  } catch {
    return 1;
  }
}

// ─── محرك التصنيف الآلي ──────────────────────────────────────────────────────
const WANTS_KEYWORDS = [
  'كافيه', 'قهوة', 'coffee', 'lavazza', 'starbucks', 'tim hortons',
  'مطعم', 'restaurant', 'برغر', 'burger', 'بيتزا', 'pizza',
  'سينما', 'cinema', 'netflix', 'spotify', 'apple', 'google play',
  'stcpay', 'رسوم', 'اشتراك', 'subscribe', 'noon', 'namshi',
  'games', 'لعب', 'ترفيه', 'شوكولا', 'حلويات',
];
const NEEDS_KEYWORDS = [
  'سداد', 'كهرباء', 'electricity', 'مياه', 'water', 'نقاء', 'نجران',
  'saco', 'ساكو', 'صيدلية', 'pharmacy', 'دواء', 'مستشفى', 'hospital',
  'محطة', 'وقود', 'fuel', 'بنزين', 'aramco', 'shell', 'total',
  'تموينات', 'بقالة', 'grocery', 'hypermarket', 'carrefour', 'panda',
  'إيجار', 'rent', 'قسط', 'installment', 'تأمين', 'insurance',
  'هاتف', 'stc', 'mobily', 'zain', 'اتصالات',
];
const SAVINGS_KEYWORDS = [
  'ادخار', 'saving', 'تحويل', 'transfer', 'استثمار', 'invest',
  'صندوق', 'fund', 'راتب', 'salary',
];

export function autoClassify(description: string): 'wants' | 'needs' | 'savings' | 'uncategorized' {
  const d = description.toLowerCase();
  if (WANTS_KEYWORDS.some(k  => d.includes(k)))   return 'wants';
  if (NEEDS_KEYWORDS.some(k  => d.includes(k)))   return 'needs';
  if (SAVINGS_KEYWORDS.some(k => d.includes(k)))  return 'savings';
  return 'uncategorized';
}

// ─── GET ─────────────────────────────────────────────────────────────────────
export async function GET(req: any) {
  const userId = await getUserId();
  try {
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get('limit') ?? 100);
    const category = searchParams.get('category');

    const db = new Database(DB_PATH);
    let rows;
    if (category && category !== 'all') {
      rows = db.prepare(
        `SELECT * FROM transactions WHERE category = ? AND user_id = ? ORDER BY date DESC LIMIT ?`
      ).all(category, userId, limit);
    } else {
      rows = db.prepare(
        `SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC LIMIT ?`
      ).all(userId, limit);
    }
    db.close();
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// ─── POST /bulk ───────────────────────────────────────────────────────────────
export async function POST(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json() as Array<{
      txDate: string;
      description: string;
      amount: number;
      category: string;
      source?: string;
      notes?: string;
    }>;

    if (!Array.isArray(body) || body.length === 0) {
      return NextResponse.json({ error: 'مصفوفة العمليات فارغة' }, { status: 400 });
    }

    const db = new Database(DB_PATH);
    const stmt = db.prepare(`
      INSERT INTO transactions (user_id, date, description, amount, category, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insert = db.transaction((rows: typeof body) => {
      for (const row of rows) {
        stmt.run(
          userId,
          row.txDate,
          row.description,
          Number(row.amount),
          row.category ?? 'uncategorized',
          Number(row.amount) > 0 ? 'income' : 'expense'
        );
      }
    });

    insert(body);
    db.close();

    return NextResponse.json({ success: true, count: body.length }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// ─── DELETE ───────────────────────────────────────────────────────────────────
export async function DELETE(req: any) {
  const userId = await getUserId();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id مطلوب' }, { status: 400 });
    const db = new Database(DB_PATH);
    db.prepare(`DELETE FROM transactions WHERE id = ? AND user_id = ?`).run(Number(id), userId);
    db.close();
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
