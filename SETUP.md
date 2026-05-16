# 🚀 Ginger Industries Automation Setup

Follow these steps to fully automate your IndiaMART lead capture, Google Sheets CRM sync, and AI replies.

## 1. Environment Variables

Copy the `.env.example` file to `.env.local`:

```bash
cp .env.example .env.local
```

You need to fill in the following variables:
- `GMAIL_CREDENTIALS`
- `GMAIL_TOKEN`
- `GOOGLE_SHEETS_CREDENTIALS`
- `SPREADSHEET_ID`
- `GEMINI_API_KEY`

---

## 2. Obtain Google Cloud Keys (Gmail & Sheets API)

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project named **Ginger Automation**.
3. Enable **Gmail API** and **Google Sheets API** in the "APIs & Services" library.
4. Go to **Credentials** -> Create Credentials.
   - For Sheets: Create a **Service Account**. Generate and download the JSON key. Paste this entire JSON string into `GOOGLE_SHEETS_CREDENTIALS`.
   - For Gmail: Create an **OAuth 2.0 Client ID** (Desktop App). Download the credentials JSON and paste it into `GMAIL_CREDENTIALS`.

*Note: For the Gmail OAuth token (`GMAIL_TOKEN`), you will need to run a local script once to authenticate your browser and generate the `token.json`, which you will then paste into the `.env.local`.*

## 3. Setup Google Sheets CRM

1. Create a new Google Sheet.
2. In row 1, add the headers: `Date`, `Name`, `Email`, `Phone`, `Location`, `Requirement`, `Source`, `Status`, `FollowUpDate`.
3. Copy the long ID from the URL (e.g., `https://docs.google.com/spreadsheets/d/<COPY_THIS_ID>/edit`) and paste it into `SPREADSHEET_ID`.
4. **Important**: Share this sheet as "Editor" with the Service Account email address found in your `GOOGLE_SHEETS_CREDENTIALS` JSON.

## 4. Get Gemini AI Key

1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API Key** and create a new key in your Google Cloud Project.
3. Paste the key into `GEMINI_API_KEY`.

---

## 5. Run the Project

Install dependencies and start the Next.js development server:

`npm install`
`npm run dev`

Visit `http://localhost:3000`. Click the **"Sync New Leads"** button to trigger the whole workflow!
