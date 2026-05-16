import { google } from 'googleapis';

export async function fetchIndiaMartEmails() {
  try {
    if (!process.env.GMAIL_CREDENTIALS || !process.env.GMAIL_TOKEN) {
      console.warn("Gmail credentials missing, returning mock data for development");
      return mockEmails();
    }

    const credentials = JSON.parse(process.env.GMAIL_CREDENTIALS);
    const token = JSON.parse(process.env.GMAIL_TOKEN);

    const { client_secret, client_id, redirect_uris } = credentials.installed || credentials.web;
    const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);
    oAuth2Client.setCredentials(token);

    const gmail = google.gmail({ version: 'v1', auth: oAuth2Client });

    // Fetch emails from IndiaMART received in the last 24 hours
    const res = await gmail.users.messages.list({
      userId: 'me',
      q: 'from:indiamart subject:"Buyer Enquiry" newer_than:1d',
    });

    const messages = res.data.messages || [];
    const emails = [];

    for (const message of messages) {
      if (!message.id) continue;

      const msg = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'full',
      });

      const payload = msg.data.payload;
      const headers = payload?.headers;

      let date = new Date().toISOString();
      if (headers) {
        const dateHeader = headers.find(h => h.name === 'Date');
        if (dateHeader && dateHeader.value) {
          date = new Date(dateHeader.value).toISOString();
        }
      }

      let text = '';
      if (payload?.parts) {
        for (const part of payload.parts) {
          if (part.mimeType === 'text/plain' && part.body?.data) {
            text = Buffer.from(part.body.data, 'base64').toString('utf-8');
            break;
          }
        }
      } else if (payload?.body?.data) {
        text = Buffer.from(payload.body.data, 'base64').toString('utf-8');
      }

      if (text) {
        emails.push({ text, date, id: message.id });
      }
    }

    return emails;
  } catch (error) {
    console.error('Error fetching emails:', error);
    return [];
  }
}

function mockEmails() {
  return [
    {
      id: 'mock-1',
      date: new Date().toISOString(),
      text: `
        Buyer Name : Rahul Kumar
        Email : rahul@example.com
        Mobile : +919876543210
        Location : Mumbai, Maharashtra
        Requirement : Looking for bulk raw materials for construction.
      `
    },
    {
      id: 'mock-2',
      date: new Date().toISOString(),
      text: `
        Buyer Name: Priya Sharma
        Buyer Email: priya.s@example.com
        Phone: 9988776655
        City: Delhi
        Product: Need 500 units of office chairs.
      `
    }
  ];
}
