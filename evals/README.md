# Evals

`cases.json` holds 5 prompts to compare agent token usage, turn count, and comment hygiene with and without the skill.

Run each prompt twice (with and without `SKILL.md` loaded), score against `expect`, subtract for `avoid`, and compare total turns and tokens used.
