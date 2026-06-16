import { db } from '@/db';
import { debts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { DebtStrategyClient } from '@/components/debt-strategy-client';

export const metadata = {
  title: 'استراتيجية سداد الديون | FinWise AR',
};

export default async function DebtStrategyPage() {
  // Fetch active debts with positive balance
  const allDebts = await db.select().from(debts).where(eq(debts.userId, 1)).all();
  
  const activeDebts = allDebts
    .filter(d => (d.currentBalance || 0) > 0)
    .map(d => ({
      id: d.id,
      name: d.name,
      currentBalance: d.currentBalance || 0,
      monthlyPayment: d.monthlyPayment || 0,
      interestRate: d.interestRate || 0,
    }));

  return <DebtStrategyClient initialDebts={activeDebts} />;
}
