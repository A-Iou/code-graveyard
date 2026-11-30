/**
 * Ghost Oracle — backend
 * Zero-dependency Node.js HTTP server that proxies fortune-telling requests
 * to an OpenAI-compatible LLM endpoint (Qiniu Conatus free tier).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const scanner = require('./scanner');

// --- dotenv-lite: load .env without dependencies ---
try {
  const envTxt = require('fs').readFileSync(require('path').join(__dirname, '.env'), 'utf8');
  for (const line of envTxt.split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.+?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch (e) {}
// --- end dotenv-lite (dotenv-lite) ---

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.QINIU_API_KEY || '';
const BASE_URL = process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1';
const MODEL = process.env.QINIU_MODEL || 'qiniu/conatus-free';
// Local fallback: DSH WorkBuddy gateway (rotating accounts, no global rate limit)
const FALLBACK_BASE = process.env.FALLBACK_BASE || '';
const FALLBACK_KEY = process.env.FALLBACK_KEY || ''; // set in .env for local fallback (optional)
const FALLBACK_MODEL = 'deepseek-v4.1-flash';

const SYSTEM_PROMPT = `You are the Necromancer of Code, a darkly humorous spirit who writes epitaphs for dead code, bugs and TODOs. Given a code "spirit" (file, line, type, snippet), write a short, theatrical, spooky-but-funny tombstone inscription (2-3 sentences max). Roast the developer gently. Never break character. Reply in the same language as the snippet context or in English.`;

const FALLBACKS = [
  'The spirits are silent... try again when the moon is high. 🌑',
  'A cold chill runs down your spine. The answer is hidden in the fog.',
  'The candles flicker. The veil is thin tonight — ask again.',
];

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function json(res, code, obj) {
  cors(res);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

async function callLLM(baseUrl, apiKey, model, question, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: question }
        ],
        max_tokens: 400,
        stream: false
      }),
      signal: ctrl.signal
    });
    if (!r.ok) return null;
    const d = await r.json();
    let ans = d.choices?.[0]?.message?.content || null;
    // Some rotating backends occasionally return empty content once; retry once in-process.
    if ((!ans || !ans.trim()) && model !== MODEL) {
      const r2 = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: [{role:'system',content:SYSTEM_PROMPT},{role:'user',content:question}], max_tokens:400, stream:false }),
        signal: ctrl.signal
      });
      if (r2.ok) { const d2 = await r2.json(); ans = d2.choices?.[0]?.message?.content || null; }
    }
    return ans && ans.trim() ? ans : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function askOracle(question) {
  // Primary: Qiniu free (100M tokens/day, but global rate limit can 429)
  if (API_KEY) {
    const a = await callLLM(BASE_URL, API_KEY, MODEL, question, 30000);
    if (a) return { answer: a, source: 'spirit' };
  }
  // Fallback: optional local gateway (only if configured via .env)
  if (FALLBACK_BASE && FALLBACK_KEY) {
    const b = await callLLM(FALLBACK_BASE, FALLBACK_KEY, FALLBACK_MODEL, question, 30000);
    if (b) return { answer: b, source: 'spirit-local' };
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); return res.end(); }

  if (req.url === '/api/health' || url.pathname === '/api/health') {
    return json(res, 200, { ok: true, model: MODEL, ai: !!API_KEY });
  }

  if (url.pathname === '/api/scan') {
    // Scan a repo path (default: bundled rotten demo so the graveyard is never empty).
    let target = url.searchParams.get('path') || path.join(__dirname, 'demo-rotten-code');
    if (!path.isAbsolute(target)) target = path.join(__dirname, target);
    const result = scanner.scan(target);
    return json(res, 200, result);
  }

  if (req.method === 'POST' && url.pathname === '/api/epitaph') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      let spirit = {};
      try { spirit = JSON.parse(body); } catch (e) {}
      const q = `Code spirit type=${spirit.kind || 'unknown'} label=${spirit.label || ''} in ${spirit.file || '?'}:${spirit.line || '?'} — snippet: ${spirit.snippet || ''}. Write its epitaph.`;
      const result = await askOracle(q);
      const final = result ? result.answer : 'Here lies a mystery. Even the spirits dare not describe it.';
      return json(res, 200, { epitaph: final, source: result ? result.source : 'echo' });
    });
    return;
  }

  if (req.method === 'POST' && (url.pathname === '/api/divine' || req.url === '/api/divine')) {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      let q = '';
      try { q = JSON.parse(body).question || ''; } catch (e) {}
      q = String(q).trim().slice(0, 500);
      if (!q) return json(res, 400, { error: 'The spirits need a question.' });

      const result = await askOracle(q);
      const final = result ? result.answer : FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
      const src = result ? result.source : 'echo';
      return json(res, 200, { question: q, answer: final, source: src });
    });
    return;
  }

  // static files
  let file = url.pathname === '/' ? '/index.html' : url.pathname;
  const safe = path.normalize(file).replace(/^(\.\.[\/\\])+/, '');
  const fp = path.join(__dirname, safe);
  fs.readFile(fp, (err, data) => {
    if (err) {
      res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'});
      return res.end('Lost in the fog... 404');
    }
    const ext = path.extname(fp);
    const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8'};
    res.writeHead(200, {'Content-Type': types[ext] || 'application/octet-stream'});
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`👻 Ghost Oracle listening on http://localhost:${PORT}`);
  console.log(`   AI: ${API_KEY ? 'connected (' + MODEL + ')' : 'echo mode (no API key)'}`);
});
