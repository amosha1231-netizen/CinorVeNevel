// Tiny proxy so signed-in users can use the AI coach without their own Gemini key.
// - Caller sends its Google access token (Authorization: Bearer ...). We verify it with Google's tokeninfo,
//   check it was issued to OUR OAuth client, and identify the user by email.
// - The Gemini key lives only in the GEMINI_API_KEY env var on this server.
// - Limits (in memory, reset on restart): per user per day and global per day, plus request size cap.
const http = require('http');
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '537132899573-9jko6i7nhm9h4am7h0na4m2a6cn4md7n.apps.googleusercontent.com';
const KEY = process.env.GEMINI_API_KEY || '';
const ORIGIN = process.env.ALLOWED_ORIGIN || 'https://amosha1231-netizen.github.io';
const USER_DAY = +process.env.USER_PER_DAY || 150;
const GLOBAL_DAY = +process.env.GLOBAL_PER_DAY || 1000;
const MAX_BODY = 1.5 * 1024 * 1024;
const MODELS = new Set(['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash']);
let day = '', perUser = new Map(), total = 0;
const tokCache = new Map();
function roll() { const d = new Date().toISOString().slice(0, 10); if (d !== day) { day = d; perUser = new Map(); total = 0; } }
function cors(res) { res.setHeader('Access-Control-Allow-Origin', ORIGIN); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS'); }
function send(res, code, obj) { cors(res); res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); }
async function who(tok) {
  const c = tokCache.get(tok); if (c && c.exp > Date.now()) return c.email;
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(tok));
  if (!r.ok) return null; const j = await r.json();
  if (j.aud !== CLIENT_ID && j.azp !== CLIENT_ID) return null;
  if (!j.email || String(j.email_verified) !== 'true') return null;
  tokCache.set(tok, { email: j.email, exp: Date.now() + 5 * 60 * 1000 });
  if (tokCache.size > 500) tokCache.clear();
  return j.email;
}
http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); return res.end(); }
  if (req.url === '/' || req.url === '/healthz') return send(res, 200, { ok: true, configured: !!KEY });
  if (req.method !== 'POST' || !req.url.startsWith('/coach')) return send(res, 404, { error: 'not found' });
  try {
    if (!KEY) return send(res, 503, { error: 'השרת עדיין לא הוגדר עם מפתח.' });
    const auth = (req.headers.authorization || '').replace(/^Bearer /, '');
    const email = auth && await who(auth);
    if (!email) return send(res, 401, { error: 'ההתחברות לגוגל פגה. התחבר מחדש בלשונית "חשבון".' });
    let body = '', size = 0;
    for await (const ch of req) { size += ch.length; if (size > MAX_BODY) return send(res, 413, { error: 'הקטע גדול מדי.' }); body += ch; }
    const p = JSON.parse(body);
    const model = MODELS.has(p.model) ? p.model : 'gemini-2.5-flash';
    roll();
    if (total >= GLOBAL_DAY) return send(res, 429, { error: 'המכסה היומית של כולם נגמרה. נסה מחר או השתמש במפתח אישי.' });
    const n = perUser.get(email) || 0;
    if (n >= USER_DAY) return send(res, 429, { error: 'הגעת למכסה היומית שלך (' + USER_DAY + ' משובים). נסה מחר או הדבק מפתח אישי.' });
    perUser.set(email, n + 1); total++;
    const g = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify({ contents: p.contents, generationConfig: p.generationConfig, systemInstruction: p.systemInstruction }) });
    const t = await g.text(); cors(res); res.writeHead(g.status, { 'Content-Type': 'application/json' }); res.end(t);
  } catch (e) { send(res, 500, { error: 'שגיאה בשרת.' }); }
}).listen(process.env.PORT || 3000);
