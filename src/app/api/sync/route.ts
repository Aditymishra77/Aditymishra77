import { NextResponse } from 'next/server';
import { fetchIndiaMartEmails } from '@/lib/gmail';
import { parseEmail } from '@/lib/parser';
import { addLead } from '@/lib/sheets';

export async function POST() {
  try {
    const emails = await fetchIndiaMartEmails();
    const processed = [];
    const errors = [];

    for (const email of emails) {
      try {
        const parsedLead = parseEmail(email.text, email.date);
        await addLead(parsedLead);
        processed.push(parsedLead);
      } catch (err) {
        console.error("Failed to process email ID:", email.id, err);
        errors.push(email.id);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${processed.length} leads.`,
      processedCount: processed.length,
      errorsCount: errors.length
    });
  } catch (error: any) {
    console.error("Sync route error:", error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
