import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkBudgets, estimateTokens } from './token-budget.mjs';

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
