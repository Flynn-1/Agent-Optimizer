import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-refs.mjs');

test('passes when paths and citations exist', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-refs-'));
  try {
    await mkdir(path.join(dir, 'references'));
    await writeFile(path.join(dir, 'SKILL.md'), 'See `references/a.md` and `a.md › Rule`.\n');
    await writeFile(path.join(dir, 'references', 'a.md'), '# A\n\n## Rule\n');
    const { stdout } = await run('node', [script, dir]);
    assert.match(stdout, /No failures/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('fails on missing path', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-refs-'));
  try {
    await writeFile(path.join(dir, 'SKILL.md'), 'See `references/missing.md`.\n');
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stdout, /missing path/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
