# Agent Optimizer

A lightweight, dependency-free [Agent Skills](https://agentskills.io) skill that helps AI coding agents **do more accurate work in fewer tokens and fewer turns**.

Works with Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Cline, Roo Code, Kilo Code, OpenCode, Gemini CLI, and any `SKILL.md`-compatible tool.

## What it enforces

- **Search before read:** targeted lookups and line windows instead of dumping entire files.
- **Turn batching:** parallel independent calls and chained shell commands.
- **Minimal diffs:** edit only what the task asks for; no speculative refactors.
- **High-signal code comments:** comment non-obvious intent, constraints, or important behavior changes — skip redundant filler comments.
- **Compact handoffs:** delegate only when context isolation or parallelism pays off.
- **Tight reporting:** concise outcome, clickable files, and verification result.
- **Self-enforced budgets:** CI runs `scripts/token-budget.mjs` so this skill stays lean.

## Structure

```text
Agent-Optimizer/
├── SKILL.md                  # Entry point (≤ 150 lines / ≤ 1,500 est. tokens)
├── AGENTS.md                 # Repo operating rules
├── GEMINI.md                 # Thin pointer for Antigravity
├── .cursorrules              # Thin pointer for Cursor
├── references/
│   ├── context-budget.md     # Search-before-read, output caps, progressive loading
│   ├── execution-loop.md     # Batching, edit-once, minimal diffs, stop conditions
│   ├── code-hygiene.md       # Minimal high-signal comments & change discipline
│   └── multi-agent.md        # Single-agent vs delegation, compact handoffs
├── scripts/
│   ├── token-budget.mjs      # Checks line & estimated-token budgets
│   └── check-refs.mjs        # Checks referenced paths & citations
└── evals/
    ├── README.md
    └── cases.json            # Token-efficiency eval prompts
```

## Install

```bash
git clone https://github.com/Flynn-1/Agent-Optimizer.git

# Shared cross-agent folder (Codex, Antigravity, Cursor, Roo, Kilo, OpenCode)
mkdir -p ~/.agents/skills
cp -R Agent-Optimizer ~/.agents/skills/agent-optimizer

# Claude Code
mkdir -p ~/.claude/skills
cp -R Agent-Optimizer ~/.claude/skills/agent-optimizer

# GitHub Copilot / VS Code
mkdir -p ~/.copilot/skills
cp -R Agent-Optimizer ~/.copilot/skills/agent-optimizer
```

## Verify locally

```bash
node --test scripts/*.test.mjs
node scripts/check-refs.mjs
node scripts/token-budget.mjs
```

## License

MIT — see [LICENSE](LICENSE).
