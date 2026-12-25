---
name: agent-optimizer
description: Enforces structured, token-efficient execution for AI coding agents. Use when planning, researching, editing, reviewing, or delegating work to reduce wasted tokens, avoid redundant reads and narration, batch independent calls, write minimal high-signal code comments, and finish more work per turn.
version: 1.0.0
---

# Agent Optimizer

Do more accurate work in fewer tokens and fewer turns. Every rule below cuts waste without cutting verification.

## Core loop

1. **Scope once.** Identify the exact files, symbols, and done condition before touching tools.
2. **Search before read.** Use targeted search/grep/glob first. Read only the line range you need — never dump whole large files or entire directories blindly.
3. **Batch every turn.** Run independent searches, reads, and edits in parallel. Chain dependent shell steps with `&&` and independent checks with `;`.
4. **Edit narrowly.** Change only what the task asks for. No unrelated refactors, formatting churn, or speculative abstractions.
5. **Comment only what matters.** Skip redundant comments and narration. Comment non-obvious intent, constraints, invariants, or behavior changes only.
6. **Verify once, concisely.** Run the narrowest check that proves the change works. Report pass/fail and real gaps — never paste long logs verbatim.
7. **Stop when done.** No recap essays, no speculative follow-up edits, no "bonus" cleanup.

## Reference routing (load only what you need)

Never load all references at once. Pick **0–2 files** matching the task:

| Task | Load |
| --- | --- |
| Large repo, noisy logs, or blowing context window | `references/context-budget.md` |
| Multi-file edits, shell loops, or slow turns | `references/execution-loop.md` |
| Writing or reviewing code and comments | `references/code-hygiene.md` |
| Splitting work across subagents or handoffs | `references/multi-agent.md` |

## Token waste checklist (avoid)

- Re-reading a file already in context or reading a whole file when 40 lines suffice.
- Issuing 5 sequential tool calls that could run in 1 parallel turn.
- Polling background tasks in a loop instead of waiting for completion notifications.
- Writing verbose comments that restate the next line of code.
- Rewriting an entire file to change 3 lines.
- Repeating the diff, plan, or tool output back to the user in prose.
- Spawning a subagent for a 1–2 tool lookup you can do directly.

## Response format

Keep replies tight and scannable:
- **Outcome:** 1 sentence (what changed / what was found).
- **Files:** clickable links to modified/created files.
- **Verification:** exact command(s) and concise result (`12/12 passed`, exit code, or blocker).
- **Open items:** only if blocked or a decision is needed.

## Hard budgets

| Surface | Target |
| --- | --- |
| `SKILL.md` | ≤ 150 lines / ≤ 1,500 est. tokens |
| Each reference file | ≤ 100 lines / ≤ 1,000 est. tokens |
| Read window | targeted line range, never speculative full-repo dumps |
| Code comments | non-obvious *why* only; zero filler |
