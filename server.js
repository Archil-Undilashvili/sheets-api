const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());

let cache = { data: null, updatedAt: 0 };

const SHEET_ID = '16X6WVCMDCdjlSienfe2we2M-Ljcvfw7MSFyYfQO5Y7s';
const API_KEY = process.env.GOOGLE_SHEETS_API_KEY;
if (!API_KEY) {
  console.error('Missing GOOGLE_SHEETS_API_KEY environment variable. Set it in Render > sheets-api > Environment.');
  process.exit(1);
}
const RANGE = 'COMB1!A1:S30';

async function refreshCache() {
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${RANGE}?key=${API_KEY}`;
    console.log('Fetching sheet range:', RANGE);
    const res = await fetch(url);
    const text = await res.text();
    console.log('Response:', text.substring(0, 300));
    const json = JSON.parse(text);
    cache = { data: json.values, updatedAt: Date.now() };
    console.log('Cache refreshed successfully!');
  } catch (e) {
    console.error('Refresh failed:', e.message);
  }
}

refreshCache();
setInterval(refreshCache, 30_000);

app.get('/api/data', (req, res) => {
  res.json({ data: cache.data, updatedAt: cache.updatedAt });
});

app.listen(3000, () => console.log('Server running on port 3000'));
