---
name: ao-scrape
description: Uses scripts/scrape-code.mjs to produce compact symbol maps, capped search matches, and exact line slices without dumping whole files into context.
version: 1.0.0
---

# ao-scrape

Use `../../scripts/scrape-code.mjs` (and `../../references/context-budget.md` if needed):

- `node scripts/scrape-code.mjs map <path> [--max 80] [--json]` — file list + symbols with line numbers.
- `node scripts/scrape-code.mjs search <pattern> <path> [--max 40] [--json]` — capped matches, trimmed lines.
- `node scripts/scrape-code.mjs slice <file> <start> <end>` — exact numbered line window.
