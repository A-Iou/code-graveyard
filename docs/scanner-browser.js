// Code Graveyard — browser edition scanner (no Node APIs)
// Scans an in-memory map of { filename: content } and returns spirit list.

const SCAN_EXT = ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.go', '.rs', '.cpp', '.c', '.rb', '.php', '.cs'];
const IGNORE_DIRS = ['node_modules', '.git', 'dist', 'build', 'vendor', '.next', '__pycache__'];
const SELF_FILES = ['scanner.js', 'server.js', 'app.js', 'scanner-browser.js'];

function hasExt(name) {
  return SCAN_EXT.some(e => name.toLowerCase().endsWith(e));
}

function baseName(p) {
  return p.split(/[\\/]/).pop();
}

function shouldSkip(path) {
  const parts = path.split(/[\\/]/);
  if (parts.some(p => IGNORE_DIRS.includes(p))) return true;
  if (SELF_FILES.includes(baseName(path))) return true;
  // skip dotfiles/dotdirs except .kiro
  if (parts.some(p => p.startsWith('.') && p !== '.kiro' && p !== '.' && p !== '..')) return true;
  return false;
}

function scanText(path, text) {
  const lines = text.split('\n');
  const spirits = [];
  lines.forEach((line, i) => {
    const n = i + 1;
    const trimmed = line.trim();
    // skip pure comments
    if (/^(\/\/|\/\*|\*|#)/.test(trimmed)) return;

    let kind = null, label = null;
    const m1 = trimmed.match(/\b(TODO|FIXME|HACK|XXX)\b/i);
    if (m1) {
      kind = 'ghost'; label = m1[0].toUpperCase();
    } else if (/\bthrow\s+new\b|\braise\s+\w*Error\b|\bexcept\b/.test(trimmed)) {
      kind = 'curse'; label = 'Error';
    } else if (/\bdebugger\b|console\.(log|debug)\(/.test(trimmed)) {
      kind = 'wisp'; label = 'debug leftover';
    } else {
      const fm = trimmed.match(/(?:function|def)\s+(\w+)/);
      if (fm) {
        const name = fm[1];
        const re = new RegExp('\\b' + name + '\\b', 'g');
        const count = (text.match(re) || []).length;
        if (count <= 1) { kind = 'tombstone'; label = name; }
      }
    }
    if (kind) {
      spirits.push({
        kind, label,
        file: baseName(path),
        path,
        line: n,
        snippet: trimmed.slice(0, 120)
      });
    }
  });
  return spirits;
}

function scanFiles(fileMap) {
  // fileMap: { "dir/a.js": "content", ... }
  const spirits = [];
  let scanned = 0;
  for (const p of Object.keys(fileMap)) {
    if (shouldSkip(p)) continue;
    if (!hasExt(p)) continue;
    scanned++;
    spirits.push(...scanText(p, fileMap[p]));
  }
  return { filesScanned: scanned, spirits };
}

window.CGScanner = { scanFiles, scanText, hasExt, baseName };
