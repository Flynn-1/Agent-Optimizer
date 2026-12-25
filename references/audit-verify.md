# Safe-Path Audit & Double-Verification

Load this whenever the user asks to audit, debug, or diagnose code, configs, or behavior.

## Shortest, safest path to the cause

1. **Start at the symptom:** error text, failing test, log line, or entry point — never scan unrelated directories first.
2. **Trace narrowly:** follow only the direct call/data path with targeted search (`rg`, `git blame`, narrow line reads). Use `scripts/scrape-code.mjs` (`map`, `search`, `slice`) to locate symbols and exact line windows without reading whole files.
3. **Read-only first:** prefer static reads and non-destructive checks over editing files or running risky commands to "see what happens".
4. **Stop at the root cause** once proven — do not chase unrelated warnings.

## Self-challenge before answering (double-verify)

Question every finding before reporting it:

- **What?** Exact defect or behavior at `path:line` (facts, not guesses).
- **Why?** True root cause — not just a downstream symptom.
- **How?** Concrete evidence proving it (code path, test, output, or contradiction). Ask: *what else could cause this, and did I rule it out?*

## Output rule

Report only verified findings (with `path:line` and evidence). Mark anything you could not run or confirm as **Unverified**. Recommend the safest, smallest fix.
