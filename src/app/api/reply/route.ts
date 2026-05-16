import { NextResponse } from 'next/server';
import { generateReply } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const { requirement, buyerName } = await request.json();

    if (!requirement || !buyerName) {
      return NextResponse.json({ success: false, error: 'Missing requirement or buyerName' }, { status: 400 });
    }

    const reply = await generateReply(requirement, buyerName);
    return NextResponse.json({ success: true, reply });
  } catch (error: any) {
    console.error("Reply generation error:", error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
