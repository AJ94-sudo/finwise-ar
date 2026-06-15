export const maxDuration = 60;
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    // We expect a base64 data url from the client: data:application/pdf;base64,....
    const { fileBase64 } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GEMINI_KEY_HERE') {
      return NextResponse.json({ 
        error: 'Missing Gemini API Key. Please add GEMINI_API_KEY to your environment variables.'
      }, { status: 500 });
    }

    if (!fileBase64) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `أنت مساعد مالي ذكي لتطبيق سعودي. سيتم تزويدك بصورة أو ملف PDF يمثل كشف حساب بنكي.
مهمتك هي استخراج جميع العمليات المالية (Transactions) من هذا الملف.
يجب إرجاع النتيجة على شكل مصفوفة (Array) بصيغة JSON نقية (بدون أي علامات Markdown وبدون كلمة json قبلها).

لكل عملية استخرج الحقول التالية حصراً:
- "txDate": تاريخ العملية بصيغة YYYY-MM-DD
- "description": وصف العملية أو اسم المتجر/الجهة (باللغة الأصلية أو معرّبة)
- "amount": قيمة العملية كرقم. إذا كانت خصماً أو مشتريات (مبلغ مدفوع) ضع الرقم بالسالب (مثال: -150.50). وإذا كان إيداعاً أو راتباً ضع الرقم بالموجب (مثال: 5000).

مثال للمخرجات المطلوبة:
[
  { "txDate": "2026-06-01", "description": "stc pay", "amount": -100 },
  { "txDate": "2026-06-03", "description": "راتب شهر مايو", "amount": 12000 },
  { "txDate": "2026-06-05", "description": "اسواق العثيم", "amount": -345.50 }
]

تأكد من استخراج أكبر قدر ممكن من العمليات الواضحة. أرجع فقط الـ JSON Array بدون أي نص إضافي.`;

    const base64Data = fileBase64.split(',')[1];
    const mimeType = fileBase64.split(';')[0].split(':')[1];

    const filePart = {
      inlineData: {
        data: base64Data,
        mimeType
      }
    };

    const result = await model.generateContent([prompt, filePart]);
    let text = result.response.text();
    
    // Clean up if it returned markdown
    if (text.startsWith('```json')) {
      text = text.replace(/```json\n/g, '').replace(/\n```/g, '');
    } else if (text.startsWith('```')) {
      text = text.replace(/```\n/g, '').replace(/\n```/g, '');
    }

    const data = JSON.parse(text);
    return NextResponse.json(data);

  } catch (error) {
    console.error('Bank Statement Parse Error:', error);
    return NextResponse.json({ error: 'Failed to process the bank statement. Ensure it is a clear image or PDF.' }, { status: 500 });
  }
}
