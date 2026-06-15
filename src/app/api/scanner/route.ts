export const maxDuration = 60;
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const { imageBase64 } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GEMINI_KEY_HERE') {
      return NextResponse.json({ 
        error: 'Missing Gemini API Key. Please add GEMINI_API_KEY to your environment variables.'
      }, { status: 500 });
    }

    if (!imageBase64) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-1.5-flash as it is fast and supports multimodal (vision)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are an intelligent receipt parsing AI for a Saudi financial app.
Please analyze this receipt image and extract the following information.
Format your response exactly as a pure JSON object, without any markdown formatting or code blocks (do NOT output \`\`\`json).
The JSON must have the following keys:
- "storeName" (string): the name of the store or vendor in Arabic. If English, keep it or translate to Arabic.
- "totalAmount" (number): the total amount paid (just the number).
- "date" (string): the date of the receipt (format: YYYY-MM-DD or readable Arabic string).
- "category" (string): suggest one of these categories based on the store/items: ["بقالة وسوبرماركت", "مطاعم وكافيهات", "صحة وأدوية", "سيارة ووقود", "تسوق وملابس", "أخرى"]

Example output:
{
  "storeName": "أسواق العثيم",
  "totalAmount": 150.50,
  "date": "2026-06-15",
  "category": "بقالة وسوبرماركت"
}`;

    // The imageBase64 comes as a data URL, e.g., "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
    const base64Data = imageBase64.split(',')[1];
    const mimeType = imageBase64.split(';')[0].split(':')[1];

    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType
      }
    };

    const result = await model.generateContent([prompt, imagePart]);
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
    console.error('Scanner Error:', error);
    return NextResponse.json({ error: 'Failed to process receipt' }, { status: 500 });
  }
}
