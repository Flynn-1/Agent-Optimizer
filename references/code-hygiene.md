# Code Hygiene & Minimal Comments

Load this whenever writing, editing, or reviewing code.

## Comment rule (token optimization)

Write comments **only** for information the code cannot express on its own:

- **Keep / write:** non-obvious intent, invariants, edge-case constraints, protocol/API quirks, security boundaries, or important behavior changes.
- **Skip / remove:** comments restating what the next line does, section banners, obvious JSDoc/docstring boilerplate on trivial internal functions, changelog comments, and sloppy filler.

### Examples

Bad (wastes tokens, adds zero signal):
```js
// Increment counter by 1
counter += 1;

// Loop through all items
for (const item of items) { ... }
```

Good (captures a real constraint):
```js
// Safari re-rasterizes the full viewport beneath blur() on every scroll frame.
// Keep backdrop-filter off scrolling containers.
```

## Change-driven comments

When modifying existing code:
- Leave accurate existing comments untouched.
- Update or delete comments invalidated by your change.
- Add a brief comment only if the new behavior would surprise a reader without it.

## Self-documenting first

Prefer a clear variable/function name over a comment explaining a vague name.
