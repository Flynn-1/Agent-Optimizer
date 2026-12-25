# Context Budget

Load this when working in large repos, reading noisy logs, or preserving context across long sessions.

## Search before read

1. Locate files by name or symbol (`rg -l`, glob, search tool, or `scripts/scrape-code.mjs map/search`) before opening anything.
2. Read the matched window (`StartLine`–`EndLine`, `sed -n`, or `scripts/scrape-code.mjs slice`), typically 30–120 lines.
3. Expand only if a symbol's caller or definition is outside the window.

## Cap noisy command output

Every byte printed into context is re-sent on every subsequent turn.

- Filter at the source: `--quiet`, `-q`, `--short`, `| head -n 40`, `| tail -n 40`, `rg -m 20`.
- For git: `git status --short`, `git diff --stat`, `git diff path/to/file` — never bare `git log` or huge diffs without a path.
- For test runs: print summary/failures rather than verbose passing suites.

## Progressive disclosure

- Keep always-loaded instructions (`SKILL.md`, `AGENTS.md`, rules) short and free of rarely used tables.
- Put domain-specific playbooks in `references/` and route to them with a 1-line table.
- Never load an entire `references/` directory "just in case".

## Avoid re-reading

- Track what you already read in the current turn history.
- Re-read only after an external change, failed edit match, or context compaction.
- Summarize key facts once instead of quoting large source blocks back.
