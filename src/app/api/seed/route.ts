/**
 * API endpoint تهيئة البيانات — POST /api/seed
 * استخدمه فقط عند الحاجة لإعادة تهيئة البيانات التجريبية
 */
import { NextResponse } from 'next/server';
import { db } from '@/db';
import { debts, projectsFunds, budgetAllocations } from '@/db/schema';


export async function POST() {
  try {
    // مسح بيانات المشاريع والميزانية فقط — الدخل يُدخله المستخدم بنفسه
    await db.delete(budgetAllocations).run();
    await db.delete(projectsFunds).run();
    await db.delete(debts).run();
    // ملاحظة: income_sources لا تُمسح — المستخدم يدخل بياناته الحقيقية

    await db.insert(debts).values({
      name: 'تمويل السيارة', type: 'loan',
      principal: 80000, monthlyPayment: 1595,
      interestRate: 6, startDate: '2024-01-01',
      termMonths: 60, remainingMonths: 43,
    }).run();

    await db.insert(debts).values({
      name: 'بطاقة الراجحي', type: 'credit',
      creditLimit: 15000, currentBalance: 3200, dueDay: 5,
    }).run();

    await db.insert(projectsFunds).values({
      name: 'بناء المنزل على أرض الوالد', type: 'project',
      targetAmount: 350000, currentAmount: 42000, monthlyContrib: 5000,
      targetDate: '2029-12-31', color: '#f59e0b',
    }).run();

    await db.insert(projectsFunds).values({
      name: 'صندوق تعليم سما', type: 'fund',
      targetAmount: 120000, currentAmount: 18500, monthlyContrib: 1500,
      targetDate: '2032-09-01', owner: 'سما', color: '#8b5cf6',
    }).run();

    await db.insert(projectsFunds).values({
      name: 'صندوق تعليم ديم', type: 'fund',
      targetAmount: 120000, currentAmount: 9200, monthlyContrib: 1500,
      targetDate: '2034-09-01', owner: 'ديم', color: '#ec4899',
    }).run();

    const now = new Date();
    const m = now.getMonth() + 1;
    const y = now.getFullYear();
    const budget: Array<{ category: string; categoryType: string; allocated: number; spent: number; month: number; year: number }> = [
      { category: 'المسكن والإيجار',   categoryType: 'expense', allocated: 3500, spent: 3500, month: m, year: y },
      { category: 'المواصلات',          categoryType: 'expense', allocated: 1200, spent: 850,  month: m, year: y },
      { category: 'المواد الغذائية',    categoryType: 'expense', allocated: 1500, spent: 1320, month: m, year: y },
      { category: 'الفواتير والمرافق',  categoryType: 'expense', allocated: 800,  spent: 780,  month: m, year: y },
      { category: 'الصحة والتأمين',     categoryType: 'expense', allocated: 600,  spent: 0,    month: m, year: y },
      { category: 'ترفيه وهوايات',      categoryType: 'expense', allocated: 500,  spent: 210,  month: m, year: y },
      { category: 'ملابس ومتفرقات',     categoryType: 'expense', allocated: 400,  spent: 0,    month: m, year: y },
      { category: 'طوارئ احتياطي',      categoryType: 'saving',  allocated: 1000, spent: 0,    month: m, year: y },
    ];
    await db.insert(budgetAllocations).values(budget).run();

    return NextResponse.json({ success: true, message: 'تمت إعادة تهيئة البيانات بنجاح' });
  } catch (e) {
    return NextResponse.json({ error: 'فشل إعادة التهيئة', detail: String(e) }, { status: 500 });
  }
}
