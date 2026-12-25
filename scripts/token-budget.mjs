#!/usr/bin/env node
/**
 * token-budget.mjs — checks line and estimated-token budgets for skill docs.
 * Uses a conservative 1 token ≈ 4 characters heuristic. No dependencies.
 */

import { realpathSync } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BUDGETS = {
  'SKILL.md': { maxLines: 150, maxTokens: 1500 },
  'AGENTS.md': { maxLines: 80, maxTokens: 800 },
  reference: { maxLines: 100, maxTokens: 1000 },
  subskill: { maxLines: 30, maxTokens: 250 },
};

export function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

export async function checkBudgets(root) {
  const targets = [
    { rel: 'SKILL.md', limit: BUDGETS['SKILL.md'] },
    { rel: 'AGENTS.md', limit: BUDGETS['AGENTS.md'] },
  ];
  const refDir = path.join(root, 'references');
  const hasRefs = await stat(refDir).then((s) => s.isDirectory(), () => false);
  if (hasRefs) {
    for (const name of (await readdir(refDir)).sort()) {
      if (name.endsWith('.md')) {
        targets.push({ rel: path.posix.join('references', name), limit: BUDGETS.reference });
      }
    }
  }
  const skillsDir = path.join(root, 'skills');
  const hasSkills = await stat(skillsDir).then((s) => s.isDirectory(), () => false);
  if (hasSkills) {
    for (const name of (await readdir(skillsDir)).sort()) {
      const subRel = path.posix.join('skills', name, 'SKILL.md');
      if (await stat(path.join(root, subRel)).then((s) => s.isFile(), () => false)) {
        targets.push({ rel: subRel, limit: BUDGETS.subskill });
      }
    }
  }

  const results = [];
  for (const { rel, limit } of targets) {
    const full = path.join(root, rel);
    const exists = await stat(full).then(() => true, () => false);
    if (!exists) continue;
    const text = await readFile(full, 'utf8');
    const lines = text.trimEnd().split(/\r?\n/).length;
    const tokens = estimateTokens(text);
    const ok = lines <= limit.maxLines && tokens <= limit.maxTokens;
    results.push({ rel, lines, tokens, limit, ok });
  }
  return results;
}

async function main() {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const results = await checkBudgets(root);
  let failed = false;
  let totalTokens = 0;
  for (const r of results) {
    const status = r.ok ? 'OK  ' : 'FAIL';
    if (!r.ok) failed = true;
    totalTokens += r.tokens;
    console.log(`${status} ${r.rel.padEnd(32)} ${String(r.lines).padStart(3)}/${r.limit.maxLines} lines   ~${String(r.tokens).padStart(4)}/${r.limit.maxTokens} tokens`);
  }
  console.log(`Total: ${results.length} file(s), ~${totalTokens} est. tokens`);
  if (failed) process.exitCode = 1;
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
