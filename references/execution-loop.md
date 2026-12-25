# Execution Loop

Load this for multi-file changes, shell workflows, or tasks taking too many turns.

## Batch every turn

Every round-trip re-sends the entire conversation history. Reduce turns aggressively:

- Issue all independent reads, searches, and edits in the same turn.
- Chain dependent shell commands with `&&`: `build && test && status`.
- Run independent checks together with `;` when you want every result in one shot.

## Edit cleanly once

- Read the exact surrounding lines before editing so replacements match on the first attempt.
- Group multiple edits in one file into a single multi-edit call.
- Fix all reported compiler/lint/test errors together before re-running.

## Minimal diff discipline

- Touch only files required by the user's request.
- Do not rename, reformat, reorder imports, or refactor neighboring code unless requested.
- Avoid creating helper files or abstractions for single-use logic.

## Stop conditions

Stop as soon as the requested change is implemented and verified:

- Do not add speculative fallbacks for impossible states.
- Do not poll background processes; wait for completion events.
- Do not write long closing summaries repeating what the diff already shows.
