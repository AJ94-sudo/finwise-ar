/**
 * /api/income — CRUD مصادر الدخل الأساسية (الراتب)
 * v4: معادلة 9.75% الدقيقة + ترميز packPos (level×100+degree)
 */
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { cookies } from 'next/headers';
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

import { incomeSources } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import {
  calcPrecise, getAnnualRaise, simulate5Years,
  getSalary, unpackPos, RANK_FROM_DB,
  type RankName,
} from '@/lib/teacher-scale';

function enrichSource(src: typeof incomeSources.$inferSelect) {
  const calc = calcPrecise(src.baseSalary);
  const netTotal = calc.netTotal + (src.allowances ?? 0);

  let teacherSummary = null;
  if (src.isTeacher && src.teacherGrade && src.teacherStep && src.teacherStep > 100) {
    const rankName = RANK_FROM_DB[String(src.teacherGrade)] as RankName;
    if (rankName) {
      const { level, degree } = unpackPos(src.teacherStep);
      const raise = getAnnualRaise(rankName, level, degree);
      const projection = simulate5Years(rankName, level, degree);
      teacherSummary = {
        rankName,
        level,
        degree,
        ...calc,
        raise,
        projection,
      };
    }
  }

  return {
    ...src,
    calc,
    netTotal,
    teacherSummary,
  };
}

export async function GET(req: any) {
  const userId = await getUserId();
  try {
    const rows = await db.select().from(incomeSources).where(eq(incomeSources.userId, userId)).all();
    return NextResponse.json(rows.map(enrichSource));
  } catch (e) {
    return NextResponse.json({ error: 'فشل جلب البيانات' }, { status: 500 });
  }
}

export async function POST(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { name, isTeacher, teacherGrade, teacherStep, allowances, baseSalary, bonusMonth, bonusPct } = body;
    if (!name) return NextResponse.json({ error: 'الاسم مطلوب' }, { status: 400 });

    let finalSalary = Number(baseSalary) || 0;

    // للمعلم: teacherStep = level × 100 + degree (يُرسَل من الواجهة جاهزاً)
    if (isTeacher && teacherGrade && teacherStep && Number(teacherStep) > 100) {
      const rankName = RANK_FROM_DB[String(teacherGrade)] as RankName;
      if (rankName) {
        const { level, degree } = unpackPos(Number(teacherStep));
        finalSalary = getSalary(rankName, level, degree);
      }
    }

    const result = await db.insert(incomeSources).values({
      userId,
      name,
      baseSalary: finalSalary,
      userId,
      name,
      baseSalary: finalSalary,
      bonusMonth: bonusMonth ? Number(bonusMonth) : null,
      bonusPct:   bonusPct   ? Number(bonusPct)   : 0,
      isTeacher:  Boolean(isTeacher),
      teacherGrade: teacherGrade ? String(teacherGrade) as unknown as number : null,
      teacherStep:  teacherStep  ? Number(teacherStep)  : null,
      allowances:   allowances   ? Number(allowances)   : 0,
    }).returning();

    return NextResponse.json(enrichSource(result[0]), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الإضافة', detail: String(e) }, { status: 500 });
  }
}

export async function PUT(req: any) {
  const userId = await getUserId();
  try {
    const body = await req.json();
    const { id, name, isTeacher, teacherGrade, teacherStep, allowances, baseSalary, bonusMonth, bonusPct, isActive } = body;
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });

    let finalSalary = Number(baseSalary) || 0;
    if (isTeacher && teacherGrade && teacherStep && Number(teacherStep) > 100) {
      const rankName = RANK_FROM_DB[String(teacherGrade)] as RankName;
      if (rankName) {
        const { level, degree } = unpackPos(Number(teacherStep));
        finalSalary = getSalary(rankName, level, degree);
      }
    }

    const result = await db.update(incomeSources).set({
      name,
      baseSalary: finalSalary,
      bonusMonth: bonusMonth ? Number(bonusMonth) : null,
      bonusPct:   bonusPct   ? Number(bonusPct)   : 0,
      isActive:   Boolean(isActive !== false),
      isTeacher:  Boolean(isTeacher),
      teacherGrade: teacherGrade ? String(teacherGrade) as unknown as number : null,
      teacherStep:  teacherStep  ? Number(teacherStep)  : null,
      allowances:   allowances   ? Number(allowances)   : 0,
    }).where(and(eq(incomeSources.id, Number(id)), eq(incomeSources.userId, userId))).returning();

    return NextResponse.json(enrichSource(result[0]));
  } catch (e) {
    return NextResponse.json({ error: 'فشل التعديل' }, { status: 500 });
  }
}

export async function DELETE(req: any) {
  const userId = await getUserId();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });
    await db.delete(incomeSources).where(and(eq(incomeSources.id, Number(id)), eq(incomeSources.userId, userId))).run();
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'فشل الحذف' }, { status: 500 });
  }
}
