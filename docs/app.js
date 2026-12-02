// Code Graveyard — browser edition app logic
const graveyard = document.getElementById('graveyard');
const statsEl = document.getElementById('stats');
const loadingEl = document.getElementById('loading');
const modal = document.getElementById('epitaphModal');
const epiTitle = document.getElementById('epiTitle');
const epiText = document.getElementById('epiText');

const ICONS = { ghost: '👻', curse: '⛓️', tombstone: '🪦', wisp: '🕯️' };
const LABELS = {
  ghost: 'Wandering TODO',
  curse: 'Cursed Error',
  tombstone: 'Dead Code',
  wisp: 'Leftover Spirit'
};

// ---------- epitaph generator (offline, no API key) ----------
const OPENERS = ['Here lies', 'In memory of', 'Rest now,', 'Beneath this stone:', 'Farewell,'];
const BODIES = {
  ghost: [
    'a promise made and never kept — {label} waited for a developer who moved on to another ticket.',
    '{label} lingered for years, whispering "later" into an empty backlog.',
    'someone wrote {label} at 2am, fully intending to come back. They did not.'
  ],
  curse: [
    'it threw once too often, and the try/catch finally gave up on it.',
    'born of a null check that arrived one commit too late.',
    'the error was caught, logged, and then quietly forgotten by everyone.'
  ],
  tombstone: [
    '{label} was written with hope, tested with optimism, and called by nobody.',
    'a function so pure, so complete, that the codebase simply never needed it.',
    'it did exactly what it promised. That was the problem.'
  ],
  wisp: [
    'a debug line that outlived the bug it was hunting.',
    'the console.log stayed behind — a candle left burning in an empty room.',
    'someone meant to delete this before the merge. The merge had other plans.'
  ]
};
const OMENS = [
  'May your next refactor be merciful.',
  'The linter remembers.',
  'Somewhere, a code review weeps.',
  'Its tests were green. Its purpose was not.',
  'The cache has already forgotten it.',
  'You will meet again in production.'
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function makeEpitaph(spirit) {
  const open = pick(OPENERS);
  let body = pick(BODIES[spirit.kind] || BODIES.ghost);
  body = body.replace(/\{label\}/g, spirit.label || 'this');
  return `${open} ${spirit.file}:${spirit.line} — ${body}\n\n${pick(OMENS)}`;
}

// ---------- rendering ----------
function renderStats(filesScanned, count) {
  statsEl.textContent = `Scanned ${filesScanned} files · Found ${count} spirits haunting this codebase`;
  statsEl.classList.remove('hidden');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderGraveyard(spirits) {
  graveyard.innerHTML = '';
  spirits.forEach((s, i) => {
    const div = document.createElement('div');
    div.className = 'grave ' + s.kind;
    div.style.animationDelay = Math.min(i * 0.02, 0.6) + 's';
    div.innerHTML = `
      <div class="icon">${ICONS[s.kind] || '👻'}</div>
      <div class="label">${LABELS[s.kind] || s.kind}: ${escapeHtml(s.label || '')}</div>
      <div class="loc">${escapeHtml(s.file)}:${s.line}</div>
      <div class="snippet">${escapeHtml(s.snippet || '')}</div>`;
    div.addEventListener('click', () => showEpitaph(s));
    graveyard.appendChild(div);
  });
}

function showEpitaph(spirit) {
  epiTitle.textContent = (ICONS[spirit.kind] || '👻') + ' ' + (spirit.label || 'Unknown Spirit');
  epiText.textContent = makeEpitaph(spirit);
  modal.classList.remove('hidden');
}

// ---------- scanning ----------
function runScan(fileMap) {
  loadingEl.classList.remove('hidden');
  graveyard.innerHTML = '';
  statsEl.classList.add('hidden');
  setTimeout(() => {
    const result = window.CGScanner.scanFiles(fileMap);
    renderStats(result.filesScanned, result.spirits.length);
    renderGraveyard(result.spirits);
    loadingEl.classList.add('hidden');
  }, 250);
}

document.getElementById('demoBtn').addEventListener('click', () => runScan(window.CGDemo));

// --- folder scan ---
document.getElementById('fileInput').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files);
  loadingEl.classList.remove('hidden');
  const map = {};
  for (const f of files) {
    if (f.size > 2 * 1024 * 1024) continue;
    try { map[f.webkitRelativePath || f.name] = await f.text(); } catch (err) {}
  }
  runScan(map);
});

// --- zip scan (async, supports stored + deflate) ---
document.getElementById('zipInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  loadingEl.classList.remove('hidden');
  try {
    const map = await readZip(await file.arrayBuffer());
    runScan(map);
  } catch (err) {
    statsEl.textContent = 'Could not read zip: ' + err.message;
    statsEl.classList.remove('hidden');
    loadingEl.classList.add('hidden');
  }
});

async function readZip(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);
  const dec = new TextDecoder('utf-8');
  const out = {};

  let eocd = -1;
  const min = Math.max(0, bytes.length - 65558);
  for (let i = bytes.length - 22; i >= min; i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('not a zip file');

  const count = view.getUint16(eocd + 10, true);
  let off = view.getUint32(eocd + 16, true);

  for (let n = 0; n < count; n++) {
    if (off + 46 > bytes.length) break;
    if (view.getUint32(off, true) !== 0x02014b50) break;
    const method = view.getUint16(off + 10, true);
    const compSize = view.getUint32(off + 20, true);
    const nameLen = view.getUint16(off + 28, true);
    const extraLen = view.getUint16(off + 30, true);
    const commentLen = view.getUint16(off + 32, true);
    const localOff = view.getUint32(off + 42, true);
    const name = dec.decode(bytes.subarray(off + 46, off + 46 + nameLen));

    if (!name.endsWith('/') && compSize > 0 && compSize < 2 * 1024 * 1024) {
      const lNameLen = view.getUint16(localOff + 26, true);
      const lExtraLen = view.getUint16(localOff + 28, true);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      const data = bytes.subarray(dataStart, dataStart + compSize);
      try {
        if (method === 0) {
          out[name] = dec.decode(data);
        } else if (method === 8 && typeof DecompressionStream !== 'undefined') {
          const ds = new DecompressionStream('deflate-raw');
          const stream = new Blob([data]).stream().pipeThrough(ds);
          const buf = await new Response(stream).arrayBuffer();
          out[name] = dec.decode(buf);
        }
      } catch (err) { /* skip */ }
    }
    off += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

// ---------- modal ----------
document.getElementById('closeModal').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });

// auto-scan demo on load
window.addEventListener('DOMContentLoaded', () => {
  if (window.CGDemo && window.CGScanner) runScan(window.CGDemo);
});
