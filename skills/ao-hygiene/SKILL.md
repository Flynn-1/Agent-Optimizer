---
name: ao-hygiene
description: Keeps code diffs minimal and comments high-signal only — skips redundant narrating comments and unrelated refactors to save tokens.
license: MIT
metadata:
  author: Flynn-1
  version: "1.0.0"
---

# ao-hygiene

Read `../../references/code-hygiene.md` (relative to the real `Agent-Optimizer` dir) and apply it directly.

- Change only what the task requires; no unrelated formatting or speculative abstractions.
- Comment only non-obvious intent, constraints, invariants, or behavior changes.
- Remove or update comments invalidated by your change.
