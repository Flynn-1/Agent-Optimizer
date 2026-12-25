# Low-Token Deep Research

Load this when facing a complex or unfamiliar task where you lack verified facts.

## Research with minimal token burn

1. **List exact unknowns first** (1–3 questions to answer — never browse blindly).
2. **Search narrowly:** prefer targeted `rg`/glob, symbol definitions, and official docs summaries over dumping whole files or full web pages.
3. **Isolate heavy exploration:** for broad multi-file surveys, delegate to a read-only subagent (`Goal`, `Scope`, `Constraints`, `Return format`) so only concise facts enter main context.
4. **Stop once answered:** halt research as soon as you can name the exact approach, affected files, and verification step.

## Scope gate (before any edits)

- **Present a concise brief first:** verified findings (with `path:line` or source), recommended approach, and key trade-off or risk.
- **Never start edits without clear scope.** If the target, behavior, or done condition is still ambiguous after research, ask 1–3 short questions (or request confirmation on your brief) before writing code.
- Once scope is confirmed, execute directly using `references/execution-loop.md`.
