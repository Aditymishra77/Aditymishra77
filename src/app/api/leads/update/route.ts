import { NextResponse } from 'next/server';
import { updateLeadStatus } from '@/lib/sheets';

export async function POST(request: Request) {
  try {
    const { id, status } = await request.json();

    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'Missing id or status' }, { status: 400 });
    }

    // Extract row index from 'lead-X' format
    const rowMatch = id.match(/lead-(\d+)/);
    if (!rowMatch) {
       return NextResponse.json({ success: false, error: 'Invalid ID format' }, { status: 400 });
    }
    const rowId = parseInt(rowMatch[1], 10);

    const result = await updateLeadStatus(rowId, status);

    if (result.success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Failed to update' }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Update lead route error:", error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
