import { NextResponse } from 'next/server';
import { db } from '@/db';
import { incomeSources, debts, budgetAllocations, subscriptions } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('fw_session')?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.userId || 1;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { message } = await req.json();
    const msg = message.toLowerCase();

    // Fetch user context
    const incomes = await db.select().from(incomeSources).where(eq(incomeSources.userId, userId)).all();
    const allDebts = await db.select().from(debts).where(eq(debts.userId, userId)).all();
    const subs = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).all();
    
    const totalIncome = incomes.reduce((sum, inc) => sum + inc.baseSalary + (inc.allowances || 0), 0);
    const totalDebts = allDebts.reduce((sum, d) => sum + (d.currentBalance || 0), 0);
    const monthlyDebtPayments = allDebts.reduce((sum, d) => sum + (d.monthlyPayment || 0), 0);
    const monthlySubs = subs.reduce((sum, s) => sum + (s.billingCycle === 'monthly' ? s.amount : s.amount/12), 0);
    const safeToBorrow = totalIncome * 0.33 - monthlyDebtPayments; // 33% is the standard max DTI for consumer loans in SA

    // Rule-based logic simulating AI
    let reply = "عذراً، لم أفهم سؤالك تماماً. هل يمكنك التوضيح أكثر؟ يمكنك سؤالي عن إمكانية أخذ قرض، خطة سداد الديون، أو تقييم ميزانيتك.";

    if (msg.includes('قرض') || msg.includes('سيارة') || msg.includes('تمويل')) {
      if (safeToBorrow > 0) {
        reply = `بناءً على دخلك الشهري (${totalIncome.toLocaleString()} ريال) والتزاماتك الحالية (${monthlyDebtPayments.toLocaleString()} ريال)، يمكنك أخذ تمويل بقسط لا يتجاوز **${Math.floor(safeToBorrow).toLocaleString()} ريال شهرياً** لتبقى في النطاق الآمن (أقل من 33% من الراتب). 🚗`;
      } else {
        reply = `بناءً على التزاماتك الحالية (${monthlyDebtPayments.toLocaleString()} ريال) والتي تتجاوز ثلث راتبك (${totalIncome.toLocaleString()} ريال)، **لا أنصحك** بأخذ أي تمويل جديد حالياً. أنصحك بالتركيز على سداد الديون الحالية أولاً باستخدام استراتيجية كرة الثلج. ⚠️`;
      }
    } 
    else if (msg.includes('راتب') || msg.includes('ميزانية') || msg.includes('تقسيم')) {
      reply = `أفضل طريقة لتقسيم راتبك البالغ ${totalIncome.toLocaleString()} ريال هي قاعدة **50/30/20**:\n- **${(totalIncome*0.5).toLocaleString()} ريال** للأساسيات (إيجار، فواتير، ديون)\n- **${(totalIncome*0.3).toLocaleString()} ريال** للكماليات والترفيه\n- **${(totalIncome*0.2).toLocaleString()} ريال** للادخار والاستثمار 💡`;
    }
    else if (msg.includes('دين') || msg.includes('ديون') || msg.includes('قروض') || msg.includes('سداد')) {
      if (allDebts.length > 0) {
        reply = `لديك حالياً ديون بإجمالي **${totalDebts.toLocaleString()} ريال**. أفضل طريقة للسداد هي "كرة الثلج": ابدأ بتسديد الدين الأصغر أولاً (وهو ${[...allDebts].sort((a,b)=>(a.currentBalance||0)-(b.currentBalance||0))[0]?.name}) مع دفع الحد الأدنى للبقية. سيعطيك هذا دافعاً نفسياً قوياً! ❄️`;
      } else {
        reply = `ممتاز! ليس لديك أي ديون مسجلة حالياً. هذه نقطة قوة كبيرة. أنصحك بتوجيه الفائض المالي لبناء "صندوق طوارئ" يغطي 3-6 أشهر من مصاريفك. 🛡️`;
      }
    }
    else if (msg.includes('اشتراك') || msg.includes('مصاريف') || msg.includes('فواتير')) {
      reply = `أنت تدفع حالياً **${Math.floor(monthlySubs).toLocaleString()} ريال** شهرياً على الاشتراكات. تأكد من أنك تستخدم جميع هذه الخدمات لتجنب الهدر المالي. هل هناك اشتراك يمكن إلغاؤه؟ 🔍`;
    }
    else if (msg.includes('مرحبا') || msg.includes('هلا') || msg.includes('أهلاً')) {
      reply = `أهلاً بك! أنا المستشار المالي الذكي من FinWise. لقد قمت بتحليل بياناتك، كيف يمكنني مساعدتك اليوم؟ 🤖`;
    }

    // Simulate thinking delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
