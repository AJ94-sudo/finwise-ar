export const maxDuration = 60;
import { NextResponse } from 'next/server';
import { db } from '@/db';
import { incomeSources, debts, subscriptions, projectsFunds } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { GoogleGenerativeAI } from '@google/generative-ai';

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

    // Check API Key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GEMINI_KEY_HERE') {
      return NextResponse.json({ 
        reply: 'عذراً، لم يتم إعداد مفتاح الذكاء الاصطناعي (Gemini API Key) بعد. يرجى إضافته في إعدادات النظام لكي أتمكن من مساعدتك! 🤖' 
      });
    }

    // Fetch user context
    const incomes = await db.select().from(incomeSources).where(eq(incomeSources.userId, userId)).all();
    const allDebts = await db.select().from(debts).where(eq(debts.userId, userId)).all();
    const subs = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).all();
    const goals = await db.select().from(projectsFunds).where(eq(projectsFunds.userId, userId)).all();
    
    const totalIncome = incomes.reduce((sum, inc) => sum + inc.baseSalary + (inc.allowances || 0), 0);
    const totalDebts = allDebts.reduce((sum, d) => sum + (d.currentBalance || 0), 0);
    const monthlyDebtPayments = allDebts.reduce((sum, d) => sum + (d.monthlyPayment || 0), 0);
    const monthlySubs = subs.reduce((sum, s) => sum + (s.billingCycle === 'monthly' ? s.amount : s.amount/12), 0);

    // Prepare context for Gemini
    const systemPrompt = `أنت مستشار مالي ذكي واسمك (FinWise AR). دورك هو تقديم استشارات مالية دقيقة ومبنية على البيانات الحقيقية للمستخدم، والتحدث باللغة العربية بأسلوب احترافي وودي.
    
بيانات المستخدم المالية الحالية:
- إجمالي الدخل الشهري: ${totalIncome} ريال
- إجمالي الديون القائمة: ${totalDebts} ريال
- القسط الشهري للديون: ${monthlyDebtPayments} ريال
- إجمالي الاشتراكات الشهرية: ${monthlySubs} ريال
- عدد أهداف الادخار: ${goals.length}

قواعد الإجابة:
1. كن مباشراً وعملياً في نصيحتك، واستخدم الأرقام المذكورة في سياق رسالتك لتبدو مخصصة جداً.
2. استخدم قاعدة 50/30/20 عند طلب تقسيم الميزانية.
3. إذا سأل عن قدرته على أخذ قرض، تذكر أن الحد الأقصى الآمن للاستقطاع (DTI) في السعودية هو 33% من الراتب.
4. استخدم إيموجيز بشكل خفيف (مثل 💡, 📊, ⚠️, 💰).
5. يجب أن يكون الرد قصيراً ومباشراً قدر الإمكان (حوالي 3-5 أسطر).`;

    // Call Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: systemPrompt }],
        },
        {
          role: 'model',
          parts: [{ text: 'علم، سألتزم بهذه البيانات والقواعد في تقديم الاستشارات المالية.' }],
        },
      ],
    });

    let result;
    try {
      result = await chat.sendMessage(message);
    } catch (modelError: any) {
      console.warn('Gemini 1.5 failed, attempting auto-discovery:', modelError);
      
      // Auto-discover models
      const fetchRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
      const data = await fetchRes.json();
      
      let fallbackModelName = 'gemini-1.5-flash';
      if (data && data.models) {
        const validModel = data.models.find((m: any) => 
          m.name.includes('gemini') && 
          m.supportedGenerationMethods.includes('generateContent')
        );
        if (validModel) {
          fallbackModelName = validModel.name.replace('models/', '');
        }
      }

      console.log('Using discovered model:', fallbackModelName);
      const fallbackModel = genAI.getGenerativeModel({ model: fallbackModelName });
      const fallbackChat = fallbackModel.startChat({
        history: [
          { role: 'user', parts: [{ text: systemPrompt }] },
          { role: 'model', parts: [{ text: 'علم، سألتزم بهذه البيانات.' }] },
        ],
      });
      result = await fallbackChat.sendMessage(message);
    }

    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error) {
    console.error('Advisor Error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
