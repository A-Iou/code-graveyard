const scanBtn = document.getElementById('scanBtn');
const repoPath = document.getElementById('repoPath');
const graveyard = document.getElementById('graveyard');
const statsEl = document.getElementById('stats');
const loading = document.getElementById('loading');
const modal = document.getElementById('epitaphModal');
const epiTitle = document.getElementById('epiTitle');
const epiText = document.getElementById('epiText');

const ICONS = { ghost: '👻', curse: '⛓️', tombstone: '🪦', wisp: '🕯️' };
const LABELS = { ghost: 'Wandering TODO', curse: 'Cursed Error', tombstone: 'Dead Code', wisp: 'Leftover Spirit' };

scanBtn.addEventListener('click', async () => {
  scanBtn.disabled = true;
  loading.classList.remove('hidden');
  graveyard.innerHTML = '';
  statsEl.classList.add('hidden');
  try {
    const q = repoPath.value.trim();
    const url = '/api/scan' + (q ? '?path=' + encodeURIComponent(q) : '');
    const res = await fetch(url);
    const data = await res.json();
    statsEl.textContent = `Scanned ${data.filesScanned} files · Found ${data.spirits.length} spirits haunting this codebase`;
    statsEl.classList.remove('hidden');
    data.spirits.forEach((s, i) => {
      const div = document.createElement('div');
      div.className = 'grave ' + s.kind;
      div.style.animationDelay = Math.min(i * 0.03, 0.6) + 's';
      div.innerHTML = `<div class="icon">${ICONS[s.kind] || '👻'}</div>
        <div class="label">${LABELS[s.kind] || s.kind}: ${escapeHtml(s.label || '')}</div>
        <div class="loc">${escapeHtml(s.file)}:${s.line}</div>
        <div class="snippet">${escapeHtml(s.snippet || '')}</div>`;
      div.addEventListener('click', () => showEpitaph(s));
      graveyard.appendChild(div);
    });
  } catch (e) {
    statsEl.textContent = 'The diggers failed: ' + e.message;
    statsEl.classList.remove('hidden');
  } finally {
    loading.classList.add('hidden');
    scanBtn.disabled = false;
  }
});

async function showEpitaph(spirit) {
  epiTitle.textContent = (ICONS[spirit.kind] || '👻') + ' ' + (spirit.label || 'Unknown Spirit');
  epiText.textContent = 'The Necromancer is composing...';
  modal.classList.remove('hidden');
  try {
    const res = await fetch('/api/epitaph', {
      method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(spirit)
    });
    const data = await res.json();
    epiText.textContent = data.epitaph;
  } catch (e) {
    epiText.textContent = 'The spirits refused to speak... ' + e.message;
  }
}

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

document.getElementById('closeModal').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });

// auto-scan on load
scanBtn.click();
