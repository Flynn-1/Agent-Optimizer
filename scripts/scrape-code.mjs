#!/usr/bin/env node
/**
 * scrape-code.mjs — dependency-free, token-lean code scraper for auditing and
 * pinpointing symbols/matches without dumping full files into context.
 *
 * Usage:
 *   node scripts/scrape-code.mjs map <path> [--max 80] [--json]
 *   node scripts/scrape-code.mjs search <pattern> <path> [--max 40] [--json]
 *   node scripts/scrape-code.mjs slice <file> <start> <end>
 */

import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const CODE_EXT = new Set([
  '.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.jsx', '.tsx',
  '.py', '.go', '.rs', '.java', '.kt', '.swift', '.rb', '.php',
  '.c', '.h', '.cpp', '.cs', '.vue', '.svelte', '.sql', '.sh',
]);

const IGNORED_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', 'coverage', '.cache', '__pycache__', 'target', 'vendor',
]);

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
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  const n = Number(args[idx + 1]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

async function collectFiles(target) {
  const info = await stat(target).catch(() => null);
  if (!info) throw new Error(`Path not found: ${target}`);
  if (info.isFile()) return [target];
  const out = [];
  const entries = (await readdir(target, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) out.push(...(await collectFiles(full)));
    else if (CODE_EXT.has(path.extname(entry.name).toLowerCase())) out.push(full);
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

export function searchLines(text, pattern, maxMatches = 40, fileLabel = '<input>') {
  const re = new RegExp(pattern, 'i');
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

async function cmdMap(target, maxFiles, asJson) {
  const files = await collectFiles(target);
  const items = [];
  for (const file of files.slice(0, maxFiles)) {
    const text = await readFile(file, 'utf8');
    const rel = path.relative(process.cwd(), file) || file;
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

async function cmdSearch(pattern, target, maxMatches, asJson) {
  const files = await collectFiles(target);
  const matches = [];
  for (const file of files) {
    if (matches.length >= maxMatches) break;
    const text = await readFile(file, 'utf8');
    const rel = path.relative(process.cwd(), file) || file;
    matches.push(...searchLines(text, pattern, maxMatches - matches.length, rel));
  }
  if (asJson) {
    console.log(JSON.stringify({ pattern, count: matches.length, matches }, null, 2));
    return;
  }
  if (!matches.length) {
    console.log(`No matches for /${pattern}/i in ${files.length} file(s).`);
    return;
  }
  for (const m of matches) console.log(`${m.file}:${m.line}: ${m.text}`);
  if (matches.length >= maxMatches) console.log(`... capped at ${maxMatches} match(es) (use --max or narrow pattern)`);
}

async function cmdSlice(file, startRaw, endRaw) {
  const start = Math.max(1, Number(startRaw) || 1);
  const end = Math.max(start, Number(endRaw) || start + 60);
  const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
  const stop = Math.min(lines.length, end);
  for (let i = start; i <= stop; i += 1) {
    console.log(`${String(i).padStart(4)}| ${lines[i - 1]}`);
  }
  if (stop < lines.length) console.log(`... (${lines.length - stop} more line(s))`);
}

async function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const maxDefault = args[0] === 'search' ? 40 : 80;
  const maxLimit = flagValue(args, '--max', maxDefault);
  const positional = args.filter((a, i) => a !== '--json' && a !== '--max' && args[i - 1] !== '--max');
  const [cmd, a, b, c] = positional;

  if (cmd === 'map' && a) return cmdMap(a, maxLimit, asJson);
  if (cmd === 'search' && a && b) return cmdSearch(a, b, maxLimit, asJson);
  if (cmd === 'slice' && a && b) return cmdSlice(a, b, c);

  console.log('Usage:\n  node scripts/scrape-code.mjs map <path> [--max 80] [--json]\n  node scripts/scrape-code.mjs search <pattern> <path> [--max 40] [--json]\n  node scripts/scrape-code.mjs slice <file> <start> <end>');
  process.exitCode = cmd ? 1 : 0;
}

const isMain = process.argv[1] && path.basename(process.argv[1]) === 'scrape-code.mjs';
if (isMain) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
