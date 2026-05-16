const fs = require('fs');
const readline = require('readline');
const { google } = require('googleapis');
const path = require('path');

const envPath = path.resolve(__dirname, '../.env.local');
let envContent = '';
try {
  envContent = fs.readFileSync(envPath, 'utf8');
} catch (e) {
  console.error("Please create .env.local file first as per SETUP.md instructions.");
  process.exit(1);
}

const getEnvVar = (key) => {
  const match = envContent.match(new RegExp(`^${key}=['"]?(.*?)['"]?$`, 'm'));
  return match ? match[1] : null;
};

const credentialsStr = getEnvVar('GMAIL_CREDENTIALS');
if (!credentialsStr || credentialsStr === '{}') {
  console.error("Please set GMAIL_CREDENTIALS in .env.local with your OAuth credentials JSON.");
  process.exit(1);
}

let credentials;
try {
  credentials = JSON.parse(credentialsStr);
} catch (e) {
  console.error("GMAIL_CREDENTIALS is not valid JSON.");
  process.exit(1);
}

const { client_secret, client_id, redirect_uris } = credentials.installed || credentials.web;
const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0] || 'urn:ietf:wg:oauth:2.0:oob');

const SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];

const authUrl = oAuth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
});

console.log('Authorize this app by visiting this url:', authUrl);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Enter the code from that page here: ', (code) => {
  rl.close();
  oAuth2Client.getToken(code, (err, token) => {
    if (err) return console.error('Error retrieving access token', err);
    console.log("\nSuccess! Paste the following string into GMAIL_TOKEN in your .env.local file:\n");
    console.log(JSON.stringify(token));
    console.log("\n");
  });
});
