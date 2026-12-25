---
name: ao-unslop
description: Rewrites vague, sloppy, or typo-heavy prompts into 1 crisp, project-accurate ask before acting. Skips clear prompts to save tokens.
license: MIT
metadata:
  author: Flynn-1
  version: "1.0.0"
---

# ao-unslop

Read `../../references/prompt-unslop.md` (relative to the real `Agent-Optimizer` dir) and apply it directly.

- Keep already-clear prompts untouched.
- Rewrite sloppy prompts into one grounded line (`**Optimized prompt:** ...`), then execute with minimal diff and no AI slop.
- Never invent file paths, symbols, or buzzwords.
