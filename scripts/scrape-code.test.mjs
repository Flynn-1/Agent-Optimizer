import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { extractSymbols, searchLines } from './scrape-code.mjs';

const run = promisify(execFile);
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'scrape-code.mjs');

test('extractSymbols captures JS/TS/Python/Go/Rust declarations with lines', () => {
  const sample = [
    'export async function fetchUser(id) {}',
    'export class AuthClient {}',
    'export const retry = (n) => n;',
    'def parse_config():',
    'func HandleLogin(w ResponseWriter) {}',
    'pub fn verify_token() {}',
  ].join('\n');
  const { lineCount, symbols } = extractSymbols(sample);
  assert.equal(lineCount, 6);
  assert.deepEqual(symbols.map((s) => `${s.name}:${s.line}`), [
    'fetchUser:1',
    'AuthClient:2',
    'retry:3',
    'parse_config:4',
    'HandleLogin:5',
    'verify_token:6',
  ]);
});

test('searchLines caps matches and trims long snippets', () => {
  const text = Array.from({ length: 10 }, (_, i) => `const err${i} = "BOOM ${'x'.repeat(200)}";`).join('\n');
  const matches = searchLines(text, 'BOOM', 3, 'demo.js');
  assert.equal(matches.length, 3);
  assert.equal(matches[0].line, 1);
  assert.ok(matches[0].text.length <= 140);
});

test('CLI map, search, and slice work on a temp directory', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-scrape-'));
  try {
    const file = path.join(dir, 'app.js');
    await writeFile(file, 'export function run() {\n  return 42;\n}\n');
    const mapOut = (await run('node', [script, 'map', dir, '--json'])).stdout;
    assert.equal(JSON.parse(mapOut).items[0].symbols[0].name, 'run');
    const searchOut = (await run('node', [script, 'search', 'return 42', dir])).stdout;
    assert.match(searchOut, /app\.js:2: return 42;/);
    const sliceOut = (await run('node', [script, 'slice', file, '2', '2'])).stdout;
    assert.match(sliceOut, /2\|   return 42;/);
    const eofOut = (await run('node', [script, 'slice', file, '99', '120'])).stdout;
    assert.match(eofOut, /past EOF/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('search handles invalid regex fallback, --fixed, and exact max without false cap', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-scrape-edge-'));
  try {
    const file = path.join(dir, 'edge.js');
    await writeFile(file, 'const a = foo(bar);\nconst b = foo(bar);\n');
    const exact = JSON.parse((await run('node', [script, 'search', 'foo(bar)', dir, '--fixed', '--max=2', '--json'])).stdout);
    assert.equal(exact.count, 2);
    assert.equal(exact.truncated, false);
    const fallback = JSON.parse((await run('node', [script, 'search', 'foo(bar', dir, '--max=1', '--json'])).stdout);
    assert.equal(fallback.count, 1);
    assert.equal(fallback.truncated, true);
    await writeFile(path.join(dir, 'styles.css'), '.bar { backdrop-filter: blur(12px); }\n');
    const cssSearch = (await run('node', [script, 'search', 'backdrop-filter', dir])).stdout;
    assert.match(cssSearch, /styles\.css:1:/);
    await writeFile(path.join(dir, 'bin.js'), Buffer.from([0x66, 0x6f, 0x6f, 0x00, 0x62]));
    const mapOut = JSON.parse((await run('node', [script, 'map', dir, '--json'])).stdout);
    assert.equal(mapOut.items.some((i) => i.file.endsWith('bin.js')), false);
    assert.equal(mapOut.items.some((i) => i.file.startsWith('..')), false);
    const binSlice = (await run('node', [script, 'slice', path.join(dir, 'bin.js'), '1', '5'])).stdout;
    assert.match(binSlice, /Skipped binary file/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
