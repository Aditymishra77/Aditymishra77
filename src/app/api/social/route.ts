import { NextResponse } from 'next/server';
import { generateSocialPost } from '@/lib/gemini';

export async function GET() {
  try {
    const post = await generateSocialPost("Ginger Industries Lead Automation and Business Growth");
    return NextResponse.json({ success: true, post });
  } catch (error: any) {
    console.error("Social post generation error:", error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
