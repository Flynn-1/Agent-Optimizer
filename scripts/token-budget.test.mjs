import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { checkBudgets, estimateTokens } from './token-budget.mjs';

const run = promisify(execFile);
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'token-budget.mjs');

test('estimateTokens uses ceil(length / 4)', () => {
  assert.equal(estimateTokens(''), 0);
  assert.equal(estimateTokens('abcd'), 1);
  assert.equal(estimateTokens('abcde'), 2);
});

test('checkBudgets flags an oversized SKILL.md', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-budget-'));
  try {
    await mkdir(path.join(dir, 'references'));
    await writeFile(path.join(dir, 'SKILL.md'), 'line\n'.repeat(160));
    await writeFile(path.join(dir, 'references', 'short.md'), '# Short\n\nOk.\n');
    const results = await checkBudgets(dir);
    const skill = results.find((r) => r.rel === 'SKILL.md');
    const ref = results.find((r) => r.rel === 'references/short.md');
    assert.equal(skill.ok, false);
    assert.equal(ref.ok, true);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CLI runs when invoked through a symlink', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-budget-link-'));
  try {
    const link = path.join(dir, 'token-budget.mjs');
    await symlink(script, link);
    const { stdout } = await run('node', [link]);
    assert.match(stdout, /Total: \d+ file\(s\)/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
