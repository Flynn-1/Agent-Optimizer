#!/usr/bin/env node
/**
 * scrape-code.mjs — dependency-free, token-lean code scraper for auditing and
 * pinpointing symbols/matches without dumping full files into context.
 *
 * Usage:
 *   node scripts/scrape-code.mjs map <path> [--max 80] [--json]
 *   node scripts/scrape-code.mjs search <pattern> <path> [--fixed] [--max 40] [--json]
 *   node scripts/scrape-code.mjs slice <file> <start> <end>
 */

import { realpathSync } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CODE_EXT = new Set([
  '.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.jsx', '.tsx',
  '.css', '.scss', '.sass', '.less', '.html', '.htm',
  '.py', '.go', '.rs', '.java', '.kt', '.swift', '.rb', '.php',
  '.c', '.h', '.cpp', '.cs', '.vue', '.svelte', '.sql', '.sh',
]);

const IGNORED_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', 'coverage', '.cache', '__pycache__', 'target', 'vendor',
]);

// Skip huge generated/minified bundles so map/search never blow memory or output noise.
const MAX_FILE_BYTES = 1024 * 1024;
const IGNORED_FILE = /\.(?:min|bundle)\.(?:js|mjs|cjs|css)$/i;

const SYMBOL_PATTERNS = [
  /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/,
  /^\s*(?:export\s+)?(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/,
  /^\s*(?:export\s+)?(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/,
  /^\s*(?:export\s+)?(?:interface|type|enum)\s+([A-Za-z_$][\w$]*)/,
  /^\s*(?:async\s+)?def\s+([A-Za-z_][\w]*)\s*\(/,
  /^\s*func\s+(?:\([^)]+\)\s*)?([A-Za-z_][\w]*)\s*\(/,
  /^\s*(?:pub\s+)?(?:async\s+)?fn\s+([A-Za-z_][\w]*)/,
  /^\s*(?:public|private|internal|open)?\s*(?:func|struct|class|enum|protocol)\s+([A-Za-z_][\w]*)/,
];

function flagValue(args, name, fallback) {
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === name && i + 1 < args.length) {
      const n = Number(args[i + 1]);
      if (Number.isFinite(n) && n > 0) return Math.floor(n);
    }
    if (args[i].startsWith(`${name}=`)) {
      const n = Number(args[i].slice(name.length + 1));
      if (Number.isFinite(n) && n > 0) return Math.floor(n);
    }
  }
  return fallback;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function compilePattern(pattern, fixed = false) {
  if (fixed) return new RegExp(escapeRegex(pattern), 'i');
  try {
    return new RegExp(pattern, 'i');
  } catch {
    // Fall back to literal search so unescaped symbols like foo(bar) still work.
    return new RegExp(escapeRegex(pattern), 'i');
  }
}

async function collectFiles(target, isRoot = true) {
  const info = await stat(target).catch(() => null);
  if (!info) {
    if (isRoot) throw new Error(`Path not found: ${target}`);
    return [];
  }
  if (info.isFile()) {
    if (info.size > MAX_FILE_BYTES) return [];
    return [target];
  }
  const out = [];
  const entries = (await readdir(target, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name) || IGNORED_FILE.test(entry.name)) continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) out.push(...(await collectFiles(full, false)));
    else if (entry.isFile() && CODE_EXT.has(path.extname(entry.name).toLowerCase())) {
      const fstat = await stat(full).catch(() => null);
      if (fstat && fstat.size <= MAX_FILE_BYTES) out.push(full);
    }
  }
  return out;
}

export function extractSymbols(text) {
  const symbols = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const re of SYMBOL_PATTERNS) {
      const m = line.match(re);
      if (m) {
        symbols.push({ name: m[1], line: i + 1 });
        break;
      }
    }
  }
  return { lineCount: lines.length, symbols };
}

export function searchLines(text, pattern, maxMatches = 40, fileLabel = '<input>', fixed = false) {
  const re = pattern instanceof RegExp ? pattern : compilePattern(pattern, fixed);
  const lines = text.split(/\r?\n/);
  const matches = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (re.test(lines[i])) {
      const snippet = lines[i].trim().slice(0, 140);
      matches.push({ file: fileLabel, line: i + 1, text: snippet });
      if (matches.length >= maxMatches) break;
    }
  }
  return matches;
}

async function readTextIfSafe(file) {
  const buf = await readFile(file);
  if (buf.includes(0)) return null;
  return buf.toString('utf8');
}

function displayPath(file, targetRoot) {
  const relCwd = path.relative(process.cwd(), file);
  if (relCwd && !relCwd.startsWith('..') && !path.isAbsolute(relCwd)) return relCwd;
  const relTarget = path.relative(targetRoot, file);
  return relTarget || path.basename(file);
}

async function cmdMap(target, maxFiles, asJson) {
  const files = await collectFiles(target);
  const targetStat = await stat(target);
  const targetRoot = targetStat.isDirectory() ? target : path.dirname(target);
  const items = [];
  for (const file of files.slice(0, maxFiles)) {
    const text = await readTextIfSafe(file);
    if (text === null) continue;
    const rel = displayPath(file, targetRoot);
    const { lineCount, symbols } = extractSymbols(text);
    items.push({ file: rel, lines: lineCount, symbols });
  }
  if (asJson) {
    console.log(JSON.stringify({ totalFiles: files.length, shown: items.length, items }, null, 2));
    return;
  }
  for (const item of items) {
    const sym = item.symbols.slice(0, 12).map((s) => `${s.name}:${s.line}`).join(', ');
    const more = item.symbols.length > 12 ? ` (+${item.symbols.length - 12})` : '';
    console.log(`${item.file} (${item.lines}L)${sym ? ` — ${sym}${more}` : ''}`);
  }
  if (files.length > maxFiles) console.log(`... ${files.length - maxFiles} more file(s) omitted (use --max)`);
}

async function cmdSearch(pattern, target, maxMatches, asJson, fixed) {
  const files = await collectFiles(target);
  const targetStat = await stat(target);
  const targetRoot = targetStat.isDirectory() ? target : path.dirname(target);
  const re = compilePattern(pattern, fixed);
  const probe = [];
  for (const file of files) {
    if (probe.length > maxMatches) break;
    const text = await readTextIfSafe(file);
    if (text === null) continue;
    const rel = displayPath(file, targetRoot);
    probe.push(...searchLines(text, re, maxMatches + 1 - probe.length, rel));
  }
  const truncated = probe.length > maxMatches;
  const matches = truncated ? probe.slice(0, maxMatches) : probe;
  if (asJson) {
    console.log(JSON.stringify({ pattern, count: matches.length, truncated, matches }, null, 2));
    return;
  }
  if (!matches.length) {
    console.log(`No matches for ${pattern} in ${files.length} file(s).`);
    return;
  }
  for (const m of matches) console.log(`${m.file}:${m.line}: ${m.text}`);
  if (truncated) console.log(`... capped at ${maxMatches} match(es) (use --max or narrow pattern)`);
}

async function cmdSlice(file, startRaw, endRaw) {
  const start = Math.max(1, Number(startRaw) || 1);
  const end = Math.max(start, Number(endRaw) || start + 60);
  const text = await readTextIfSafe(file);
  if (text === null) {
    console.log(`Skipped binary file: ${file}`);
    return;
  }
  const lines = text.split(/\r?\n/);
  const stop = Math.min(lines.length, end);
  if (start > lines.length) {
    console.log(`Start line ${start} is past EOF (${lines.length} line(s)).`);
    return;
  }
  for (let i = start; i <= stop; i += 1) {
    console.log(`${String(i).padStart(4)}| ${lines[i - 1]}`);
  }
  if (stop < lines.length) console.log(`... (${lines.length - stop} more line(s))`);
}

async function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const fixed = args.includes('--fixed');
  const positional = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--json' || a === '--fixed' || a.startsWith('--max=')) continue;
    if (a === '--max') {
      i += 1;
      continue;
    }
    positional.push(a);
  }
  const [cmd, a, b, c] = positional;
  const maxLimit = flagValue(args, '--max', cmd === 'search' ? 40 : 80);

  if (cmd === 'map' && a) return cmdMap(a, maxLimit, asJson);
  if (cmd === 'search' && a && b) return cmdSearch(a, b, maxLimit, asJson, fixed);
  if (cmd === 'slice' && a && b) return cmdSlice(a, b, c);

  console.log('Usage:\n  node scripts/scrape-code.mjs map <path> [--max 80] [--json]\n  node scripts/scrape-code.mjs search <pattern> <path> [--fixed] [--max 40] [--json]\n  node scripts/scrape-code.mjs slice <file> <start> <end>');
  process.exitCode = cmd ? 1 : 0;
}

function isDirectRun() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
