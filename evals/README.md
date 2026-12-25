# Evals

`cases.json` holds 9 prompts to compare agent token usage, turn count, prompt unslopping, research/scope gating, safe-path auditing, checkpoint/resume, and comment hygiene with and without the skill.

Run each prompt twice (with and without `SKILL.md` loaded), score against `expect`, subtract for `avoid`, and compare total turns and tokens used.
