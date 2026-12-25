# Prompt Unslop

Load this when a user prompt is vague, rambling, typo-heavy, or missing target details.

## When to trigger

- **Sloppy prompt** (ambiguous target, filler, mixed asks, no done condition): rewrite it once in 1–2 crisp sentences before executing.
- **Clear prompt:** skip the rewrite and execute directly. Do not waste tokens restating a prompt that is already sharp.

## Rewrite formula

Keep the user's real intent, remove filler, and anchor it to the actual project (files, stack, symbols you actually saw — never invent names):

```text
**Optimized prompt:** <action verb> <exact target/scope> in <file/stack>, <key constraint>, and verify with <check>.
```

### Example

Sloppy:
> "hey can u like fix the login thing its kinda broken and messy maybe clean it up and make sure it works good with no bugs"

Optimized:
> **Optimized prompt:** Debug and fix the failing auth flow in `src/auth/login.ts` with a minimal diff, no unrelated refactors, minimal comments, and verify with the auth tests.

## Anti-slop output rules

- Ground every path, API, and constraint in what exists in the repo.
- Ask **at most 1 short question** only if the ambiguity would cause the wrong change; otherwise state your assumption inside the optimized prompt and proceed.
- Cut buzzwords ("robust", "production-grade", "seamlessly", "best practices").
- Deliver bug-free, minimal output: check edge cases that actually matter, run the narrowest proving test, and never ship placeholder code or untested guesses.
