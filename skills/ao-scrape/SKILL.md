---
name: ao-scrape
description: Uses scripts/scrape-code.mjs to produce compact symbol maps, capped search matches, and exact line slices without dumping whole files into context.
license: MIT
compatibility: Requires Node.js 18+ to run scripts/scrape-code.mjs.
metadata:
  author: Flynn-1
  version: "1.0.0"
---

# ao-scrape

Use `../../scripts/scrape-code.mjs` (resolve relative to the real `Agent-Optimizer` directory, not the user's project cwd; see `../../references/context-budget.md` if needed):

- `node <ao>/scripts/scrape-code.mjs map <path> [--max 80] [--json]` — file list + symbols with line numbers.
- `node <ao>/scripts/scrape-code.mjs search <pattern> <path> [--fixed] [--max 40] [--json]` — capped matches, trimmed lines.
- `node <ao>/scripts/scrape-code.mjs slice <file> <start> <end>` — exact numbered line window.
