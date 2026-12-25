# Checkpoint & Resume

Load this when a task is long, approaching a token/context limit, paused, or resuming after an interruption.

## Save a compact checkpoint

Before stopping, pausing, or running low on tokens, emit a tiny checkpoint (in chat, or in `.agent-checkpoint.md` only if the user permits writing a temp file). Keep it under 12 lines:

```text
**Checkpoint**
- **Goal:** <1 sentence>
- **Done:** <completed files/steps, no prose>
- **State:** <branch, passing/failing check, uncommitted files>
- **Next step:** <exact next action + file:line>
- **Decisions/blockers:** <only what is unresolved>
```

## Resume without wasting tokens

When continuing a paused or stopped task:

1. **Auto-resume** only when the environment/orchestrator invokes you again to continue the same approved task. If the pause came from a user stop, blocker, risky action, or ambiguity, **ask permission first** with one short line.
2. Read the checkpoint and `git status --short` (or the single failing command) — **do not** re-read files already marked done unless they changed externally.
3. Continue directly from **Next step**. Do not repeat the plan or recap earlier turns.
4. Once finished and verified, delete `.agent-checkpoint.md` if one was created (or note it is safe to remove).
