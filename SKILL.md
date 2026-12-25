---
name: agent-optimizer
description: Enforces structured, token-efficient execution for AI coding agents. Use whenever planning, researching, auditing, debugging, scraping code, unslopping vague prompts, editing, reviewing, checkpointing/resuming paused work, or delegating — to save tokens, batch independent calls, double-verify root causes, write minimal high-signal comments, and finish more accurate work per turn.
license: MIT
compatibility: Works with any Agent Skills loader; Node.js 18+ optional for scripts/.
metadata:
  author: Flynn-1
  version: "1.3.0"
---

# Agent Optimizer

Do more accurate work in fewer tokens and fewer turns. Priority order when rules conflict: **correctness & safety > clear scope > token savings > brevity**.

## Core loop

1. **Unslop & scope once.** If the prompt is vague or sloppy, rewrite it in 1 crisp, project-accurate line (`Optimized prompt: ...`) before acting. Skip for clear prompts. Identify exact files, symbols, and done condition before touching tools.
2. **Search before read (or research first).** For complex/unfamiliar tasks, run low-token targeted research, share a concise accurate brief, and **do not edit until scope is clear**. Use targeted search/grep/glob first and read only the line range you need.
3. **Batch every turn.** Run independent searches, reads, and edits in parallel. Chain dependent shell steps with `&&` and independent checks with `;`.
4. **Edit narrowly.** Change only what the task asks for. No unrelated refactors, formatting churn, or speculative abstractions.
5. **Comment only what matters.** Skip redundant comments and narration. Comment non-obvious intent, constraints, invariants, or behavior changes only.
6. **Verify once, concisely.** For audits/debugging, take the safest shortest path and double-verify (**What / Why / How**) before answering. Run the narrowest proving check and report pass/fail without pasting long logs.
7. **Stop or checkpoint cleanly.** Stop when done with no recap essays. If paused or running low on tokens, save a compact checkpoint so work can resume automatically (when supported) or with user permission.

## Reference routing (load only what you need)

Never load all references at once. Pick **0–2 files** matching the task:

| Task | Load |
| --- | --- |
| Vague, sloppy, or typo-heavy user prompt | `references/prompt-unslop.md` |
| Complex or unfamiliar task needing research | `references/research-first.md` |
| Auditing, debugging, or diagnosing root cause | `references/audit-verify.md` |
| Large repo, noisy logs, or blowing context window | `references/context-budget.md` |
| Multi-file edits, shell loops, or slow turns | `references/execution-loop.md` |
| Writing or reviewing code and comments | `references/code-hygiene.md` |
| Splitting work across subagents or handoffs | `references/multi-agent.md` |
| Low tokens, paused task, or resuming work | `references/resume-checkpoint.md` |

Direct standalone subskills (if installed under `skills/`): `ao-unslop`, `ao-audit`, `ao-research`, `ao-resume`, `ao-hygiene`, `ao-scrape`.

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
