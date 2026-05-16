import { google } from 'googleapis';
import { ParsedLead } from './parser';

export async function addLead(lead: ParsedLead) {
  try {
    if (!process.env.GOOGLE_SHEETS_CREDENTIALS || !process.env.SPREADSHEET_ID) {
      console.warn("Google Sheets credentials missing, logging to console instead");
      console.log("New Lead:", lead);
      return { success: true, mock: true };
    }

    const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.SPREADSHEET_ID;

    // We assume columns are: [Date, Name, Email, Phone, Location, Requirement, Source, Status, FollowUpDate]
    const values = [
      [
        lead.receivedAt,
        lead.buyerName,
        lead.email,
        lead.phone,
        lead.location,
        lead.requirement,
        lead.source,
        'New', // Default status
        '', // Empty follow-up date initially
      ]
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Leads!A:I',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    });

    return { success: true };
  } catch (error) {
    console.error('Error adding lead to Sheets:', error);
    return { success: false, error };
  }
}

export async function getLeads() {
  try {
    if (!process.env.GOOGLE_SHEETS_CREDENTIALS || !process.env.SPREADSHEET_ID) {
      return mockLeads();
    }

    const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.SPREADSHEET_ID;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Leads!A2:I', // Assuming row 1 is headers
    });

    const rows = response.data.values || [];

    return rows.map((row, index) => ({
      id: `lead-${index + 2}`, // Row index + 2 for headers
      receivedAt: row[0] || '',
      buyerName: row[1] || '',
      email: row[2] || '',
      phone: row[3] || '',
      location: row[4] || '',
      requirement: row[5] || '',
      source: row[6] || '',
      status: row[7] || 'New',
      followUpDate: row[8] || '',
    }));
  } catch (error) {
    console.error('Error fetching leads from Sheets:', error);
    return [];
  }
}

export async function updateLeadStatus(rowId: number, status: string) {
  try {
     if (!process.env.GOOGLE_SHEETS_CREDENTIALS || !process.env.SPREADSHEET_ID) {
      return { success: true, mock: true };
    }

    const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.SPREADSHEET_ID;

    // Update Status column (H)
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `Leads!H${rowId}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[status]],
      },
    });

    return { success: true };
  } catch (error) {
     console.error('Error updating lead in Sheets:', error);
     return { success: false, error };
  }
}

function mockLeads() {
  return [
    {
      id: 'lead-2',
      receivedAt: new Date().toISOString(),
      buyerName: 'Rahul Kumar',
      email: 'rahul@example.com',
      phone: '+919876543210',
      location: 'Mumbai, Maharashtra',
      requirement: 'Looking for bulk raw materials for construction.',
      source: 'IndiaMART',
      status: 'New',
      followUpDate: ''
    },
    {
      id: 'lead-3',
      receivedAt: new Date(Date.now() - 86400000).toISOString(),
      buyerName: 'Priya Sharma',
      email: 'priya.s@example.com',
      phone: '9988776655',
      location: 'Delhi',
      requirement: 'Need 500 units of office chairs.',
      source: 'IndiaMART',
      status: 'Contacted',
      followUpDate: new Date(Date.now() + 86400000).toISOString()
    }
  ];
}
