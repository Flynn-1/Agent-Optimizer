---
name: ao-resume
description: Saves a tiny (<12-line) checkpoint when paused or low on tokens, and resumes directly from Next step without re-reading finished work.
license: MIT
metadata:
  author: Flynn-1
  version: "1.0.0"
---

# ao-resume

Read `../../references/resume-checkpoint.md` (relative to the real `Agent-Optimizer` dir) and apply it directly.

- Save a compact checkpoint before stopping or pausing (`Goal`, `Done`, `State`, `Next step`, `Decisions/blockers`).
- On resume, read only the checkpoint and `git status --short` (or failing check); continue from **Next step**.
- Auto-resume when continued by the environment; ask permission first after a user stop, blocker, or risky action.
