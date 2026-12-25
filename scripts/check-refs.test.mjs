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
    await writeFile(path.join(dir, 'SKILL.md'), '---\nname: demo\n---\nSee `references/a.md` and `a.md › Rule`.\n');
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
    await writeFile(path.join(dir, 'SKILL.md'), '---\nname: demo\n---\nSee `references/missing.md`.\n');
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stdout, /missing path/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('fails on subskill name mismatch and bare reference path', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-refs-sub-'));
  try {
    await mkdir(path.join(dir, 'skills', 'ao-demo'), { recursive: true });
    await mkdir(path.join(dir, 'references'));
    await writeFile(path.join(dir, 'SKILL.md'), '---\nname: demo\n---\n');
    await writeFile(path.join(dir, 'references', 'a.md'), '# A\n');
    await writeFile(path.join(dir, 'skills', 'ao-demo', 'SKILL.md'), '---\nname: wrong\n---\nSee `references/a.md`.\n');
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stdout, /frontmatter name must match folder/);
      assert.match(err.stdout, /use \.\.\/\.\.\/ relative path/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('fails on invalid evals/cases.json', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-refs-eval-'));
  try {
    await mkdir(path.join(dir, 'evals'));
    await writeFile(path.join(dir, 'SKILL.md'), '---\nname: demo\ndescription: Demo.\n---\n');
    await writeFile(path.join(dir, 'evals', 'cases.json'), JSON.stringify({ cases: [{ id: 'dup', prompt: 'x', expect: ['a'], avoid: [] }, { id: 'dup', prompt: 'y', expect: ['b'], avoid: ['c'] }] }));
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stdout, /duplicate or missing id/);
      assert.match(err.stdout, /must be non-empty/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('fails on non-standard top-level frontmatter key', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ao-refs-fm-'));
  try {
    await writeFile(path.join(dir, 'SKILL.md'), '---\nname: Bad_Name\nversion: 1.0.0\n---\n');
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stdout, /non-standard frontmatter key "version"/);
      assert.match(err.stdout, /invalid name "Bad_Name"/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
