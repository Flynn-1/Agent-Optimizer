#!/usr/bin/env node
/**
 * check-refs.mjs — verifies referenced paths and `file.md › Heading` citations.
 * No dependencies.
 */

import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const exists = async (p) => stat(p).then(() => true, () => false);

async function listMarkdown(dir) {
  if (!(await exists(dir))) return [];
  const names = await readdir(dir);
  return names.filter((n) => n.endsWith('.md')).map((n) => path.join(dir, n));
}

if (!(await exists(path.join(root, 'SKILL.md')))) {
  console.error(`No SKILL.md in ${root}`);
  process.exit(1);
}

const optional = ['AGENTS.md', 'README.md', 'GEMINI.md', '.cursorrules', 'evals/README.md'].map((r) => path.join(root, r));
const present = await Promise.all(optional.map(exists));
const subskillsDir = path.join(root, 'skills');
const subskills = [];
if (await exists(subskillsDir)) {
  for (const name of (await readdir(subskillsDir)).sort()) {
    const file = path.join(subskillsDir, name, 'SKILL.md');
    if (await exists(file)) subskills.push(file);
  }
}
const sources = [
  path.join(root, 'SKILL.md'),
  ...optional.filter((_, i) => present[i]),
  ...(await listMarkdown(path.join(root, 'references'))),
  ...subskills,
];

const headingsCache = new Map();
async function headings(file) {
  if (!headingsCache.has(file)) {
    const set = new Set();
    for (const line of (await readFile(file, 'utf8')).split(/\r?\n/)) {
      const m = line.match(/^#{1,6}\s+(.*?)\s*$/);
      if (m) set.add(m[1].replace(/\s+/g, ' ').trim());
    }
    headingsCache.set(file, set);
  }
  return headingsCache.get(file);
}

const problems = [];
let pathCount = 0;
let citationCount = 0;

for (const src of sources) {
  const rel = path.relative(root, src);
  const text = await readFile(src, 'utf8');

  for (const m of text.matchAll(/`((?:\.\.\/\.\.\/)?(?:references|scripts|evals)\/[^`\s]+)`/g)) {
    const p = m[1];
    if (/[<*…]/.test(p)) continue;
    pathCount += 1;
    const base = p.startsWith('../../') ? path.dirname(src) : root;
    if (!(await exists(path.join(base, p)))) {
      problems.push(`${rel}: missing path ${p}`);
    }
  }

  for (const m of text.matchAll(/`([a-z0-9-]+\.md)\s*›\s*([^`]+)`/g)) {
    const [, file, trail] = m;
    if (file === 'file.md') continue;
    const heading = trail.split('›').pop().replace(/\s+/g, ' ').trim();
    citationCount += 1;
    const target = path.join(root, 'references', file);
    if (!(await exists(target))) {
      problems.push(`${rel}: citation file not found ${file}`);
      continue;
    }
    if (!(await headings(target)).has(heading)) {
      problems.push(`${rel}: heading "${heading}" not found in references/${file}`);
    }
  }
}

for (const file of subskills) {
  const folder = path.basename(path.dirname(file));
  const text = await readFile(file, 'utf8');
  const m = text.match(/^name:\s*([^\s]+)\s*$/m);
  if (!m || m[1] !== folder) {
    problems.push(`${path.relative(root, file)}: frontmatter name must match folder "${folder}"`);
  }
  const bare = [...text.matchAll(/`((?:references|scripts|evals)\/[^`\s]+)`/g)];
  if (bare.length) {
    problems.push(`${path.relative(root, file)}: use ../../ relative path instead of "${bare[0][1]}"`);
  }
}

const rootSkillText = await readFile(path.join(root, 'SKILL.md'), 'utf8');
const rootName = rootSkillText.match(/^name:\s*([^\s]+)\s*$/m);
if (!rootName) {
  problems.push('SKILL.md: missing frontmatter name');
}

const casesPath = path.join(root, 'evals/cases.json');
if (await exists(casesPath)) {
  const data = JSON.parse(await readFile(casesPath, 'utf8'));
  const seen = new Set();
  for (const c of data.cases ?? []) {
    if (!c.id || seen.has(c.id)) problems.push(`evals/cases.json: duplicate or missing id "${c.id}"`);
    seen.add(c.id);
    if (!c.prompt || !Array.isArray(c.expect) || !c.expect.length || !Array.isArray(c.avoid) || !c.avoid.length) {
      problems.push(`evals/cases.json (${c.id}): prompt, expect[], and avoid[] must be non-empty`);
    }
  }
}

console.log(`Paths checked: ${pathCount}`);
console.log(`Citations checked: ${citationCount}`);
if (problems.length) {
  for (const p of problems) console.log(`  FAIL ${p}`);
  process.exitCode = 1;
} else {
  console.log('No failures.');
}
