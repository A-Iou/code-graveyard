/**
 * Code Graveyard — static code scanner (zero dependency)
 * Scans a directory for "the undead" in source code:
 *   - dead code stubs (unused-looking functions)
 *   - TODO / FIXME / HACK  -> wandering ghosts
 *   - error throws / catch -> curses
 *   - debugger / console.log -> leftover spirits
 */
const fs = require('fs');
const path = require('path');

const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'vendor', '.next', '__pycache__']);
const SCAN_EXT = new Set(['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.go', '.rs', '.cpp', '.c', '.rb', '.php', '.cs']);
const SELF_FILES = new Set(['scanner.js', 'server.js', 'app.js']); // skip our own infra

function walk(dir, out, depth) {
  if (depth > 6) return;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
  for (const e of entries) {
    if (e.name.startsWith('.') && e.name !== '.kiro') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!IGNORE_DIRS.has(e.name)) walk(p, out, depth + 1);
    } else if (SCAN_EXT.has(path.extname(e.name))) {
      if (SELF_FILES.has(e.name)) continue;
      out.push(p);
    }
  }
}

function scanFile(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return null; }
  const lines = text.split('\n');
  const spirits = [];
  lines.forEach((line, i) => {
    const n = i + 1;
    const trimmed = line.trim();
    // skip pure comment lines (// ... or /* ... or * ... or # ...)
    if (/^(\/\/|\/\*|\*|#)/.test(trimmed)) return;
    let kind = null, label = null;
    if (/\b(TODO|FIXME|HACK|XXX)\b/i.test(line)) {
      kind = 'ghost'; label = (line.match(/\b(TODO|FIXME|HACK|XXX)\b/i) || [])[0].toUpperCase();
    } else if (/\bthrow\s+new\b|\braise\s+\w+Error\b|\bexcept\b/.test(line)) {
      kind = 'curse'; label = 'Error';
    } else if (/\bdebugger\b|console\.(log|debug)\(/.test(line)) {
      kind = 'wisp'; label = 'debug leftover';
    } else if (/function\s+\w+\s*\(|def\s+\w+\s*\(|(?:const|let|var)\s+\w+\s*=\s*(?:function|\()/.test(line)) {
      // potential dead-code stub: shallow heuristic (name referenced only once)
      const m = line.match(/(?:function|def)\s+(\w+)/);
      if (m) {
        const name = m[1];
        const count = (text.match(new RegExp('\\b' + name + '\\b', 'g')) || []).length;
        if (count <= 1) { kind = 'tombstone'; label = name; }
      }
    }
    if (kind) spirits.push({ kind, label, file: path.basename(file), line: n, snippet: line.trim().slice(0, 120) });
  });
  return spirits;
}

function scan(root) {
  const files = [];
  walk(root, files, 0);
  const spirits = [];
  for (const f of files) {
    const r = scanFile(f);
    if (r) spirits.push(...r);
  }
  return { filesScanned: files.length, spirits };
}

module.exports = { scan };
