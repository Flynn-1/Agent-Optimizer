---
name: ao-audit
description: Audits or debugs code via the shortest read-only path, then double-verifies every finding with What, Why, and How before answering.
license: MIT
metadata:
  author: Flynn-1
  version: "1.0.0"
---

# ao-audit

Read `../../references/audit-verify.md` (relative to the real `Agent-Optimizer` dir) and use `../../scripts/scrape-code.mjs` when tracing large files.

- Start at the symptom and trace read-only first.
- Double-verify every finding: **What** (`path:line`), **Why** (root cause), **How** (evidence & ruled-out causes).
- Mark anything not executed as **Unverified**. Recommend the safest minimal fix.
