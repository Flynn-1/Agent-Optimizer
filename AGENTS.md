# AGENTS.md

Operating rules for agents working inside `Agent-Optimizer`.

## Structure

- `SKILL.md` — concise entry point loaded on trigger. Keep under 150 lines.
- `references/` — focused guides loaded on demand (0–2 per task).
- `scripts/token-budget.mjs` — checks line and estimated-token budgets for `SKILL.md`, `AGENTS.md`, and `references/*.md`.
- `scripts/scrape-code.mjs` — token-lean code scraper (`map`, `search`, `slice`) for pinpointing symbols and line windows.
- `scripts/check-refs.mjs` — checks referenced paths and `file.md › Heading` citations.
- `evals/cases.json` — token-efficiency evaluation prompts.

## Rules

- Keep every guide short, actionable, and example-light. Cut prose that does not change agent behavior.
- Only add code comments for non-obvious intent, constraints, or behavior changes — never sloppy filler comments.
- Run checks before finishing:

```bash
node --test scripts/*.test.mjs
node scripts/check-refs.mjs
node scripts/token-budget.mjs
```
