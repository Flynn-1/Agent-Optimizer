# Multi-Agent Handoffs

Load this before delegating to a subagent or coordinating parallel agents.

## When to stay single-agent

Do the work directly when:
- It takes 1–3 targeted reads/edits.
- Steps are strictly sequential and share tight local context.
- Spawning costs more tokens in briefing than doing the task.

## When to delegate

Delegate when:
- Exploration spans many files/directories and would bloat the main context.
- Two or more independent workstreams can run in parallel cleanly.
- A read-only audit/review benefits from fresh eyes.

## Compact handoff contract

Every subagent brief must be self-contained and short (4 lines):

1. **Goal:** exact deliverable and done condition.
2. **Scope:** files/dirs/symbols to touch (and what NOT to touch).
3. **Constraints:** key rules (minimal comments, no unrelated refactors, checks to run).
4. **Return format:** concise summary, `path:line` findings, and verification result — no raw file dumps.

## Do not duplicate work

- Do not re-read every file a subagent already summarized unless verifying a specific conflict.
- Pass exact IDs, paths, and error text verbatim — never paraphrase identifiers.
