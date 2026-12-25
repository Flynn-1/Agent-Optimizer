# Agent Optimizer

A lightweight, dependency-free [Agent Skills](https://agentskills.io) skill that helps AI coding agents **do more accurate work in fewer tokens and fewer turns**.

Works with Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Cline, Roo Code, Kilo Code, OpenCode, Gemini CLI, and any `SKILL.md`-compatible tool.

## What it enforces

- **Prompt unslop:** rewrites vague/sloppy prompts into 1 crisp, project-accurate line before acting (skips already-clear prompts).
- **Low-token research & scope gate:** researches unfamiliar/complex tasks narrowly, shares a concise verified brief first, and refuses to start edits without clear scope.
- **Safe-path audit & double-verification:** pinpoints root causes via the shortest read-only path, then self-checks **What / Why / How** before answering.
- **Token-lean code scraper:** `scripts/scrape-code.mjs` extracts symbol maps, capped search matches, and exact line slices without dumping whole files.
- **Search before read:** targeted lookups and line windows instead of dumping entire files.
- **Turn batching:** parallel independent calls and chained shell commands.
- **Minimal diffs:** edit only what the task asks for; no speculative refactors.
- **High-signal code comments:** comment non-obvious intent, constraints, or important behavior changes — skip redundant filler comments.
- **Compact handoffs:** delegate only when context isolation or parallelism pays off.
- **Checkpoint & resume:** saves a tiny state snapshot when paused or low on tokens so work resumes automatically (where supported) or with user permission without re-reading done work.
- **Tight reporting:** concise outcome, clickable files, and verification result.
- **Self-enforced budgets:** CI runs `scripts/token-budget.mjs` so this skill stays lean.

## Structure

```text
Agent-Optimizer/
├── SKILL.md                  # Entry point (≤ 150 lines / ≤ 1,500 est. tokens)
├── AGENTS.md                 # Repo operating rules
├── GEMINI.md                 # Thin pointer for Antigravity
├── .cursorrules              # Thin pointer for Cursor
├── skills/                   # Optional standalone wrapper subskills
│   ├── ao-unslop/SKILL.md
│   ├── ao-audit/SKILL.md
│   ├── ao-research/SKILL.md
│   ├── ao-resume/SKILL.md
│   ├── ao-hygiene/SKILL.md
│   └── ao-scrape/SKILL.md
├── references/
│   ├── prompt-unslop.md      # Turns sloppy prompts into crisp, project-accurate asks
│   ├── research-first.md     # Low-token deep research & clear-scope gate
│   ├── audit-verify.md       # Shortest safe audit path & What/Why/How double-check
│   ├── context-budget.md     # Search-before-read, output caps, progressive loading
│   ├── execution-loop.md     # Batching, edit-once, minimal diffs, stop conditions
│   ├── code-hygiene.md       # Minimal high-signal comments & change discipline
│   ├── multi-agent.md        # Single-agent vs delegation, compact handoffs
│   └── resume-checkpoint.md  # Compact pause/resume state when low on tokens
├── scripts/
│   ├── scrape-code.mjs       # Low-token symbol map, search, and line slicer
│   ├── token-budget.mjs      # Checks line & estimated-token budgets
│   └── check-refs.mjs        # Checks referenced paths & citations
└── evals/
    ├── README.md
    └── cases.json            # Token-efficiency eval prompts
```

## Install

```bash
git clone https://github.com/Flynn-1/Agent-Optimizer.git

# Full skill (umbrella router + all references)
mkdir -p ~/.agents/skills
cp -R Agent-Optimizer ~/.agents/skills/agent-optimizer

# Optional: also expose standalone /ao-* subskills (symlink keeps ../../ references working)
# Note: installing all 6 adds ~250 description tokens per turn; link only what you use if minimizing overhead.
ln -s "$PWD"/Agent-Optimizer/skills/ao-* ~/.agents/skills/
# For Claude Code / Copilot, link the same folders into ~/.claude/skills/ or ~/.copilot/skills/

# Claude Code
mkdir -p ~/.claude/skills
cp -R Agent-Optimizer ~/.claude/skills/agent-optimizer

# GitHub Copilot / VS Code
mkdir -p ~/.copilot/skills
cp -R Agent-Optimizer ~/.copilot/skills/agent-optimizer
```

## Direct subskills

| Command | Purpose |
| --- | --- |
| `/ao-unslop` | Rewrite vague/sloppy prompts into 1 crisp, repo-accurate line |
| `/ao-audit` | Shortest safe audit path + **What / Why / How** double-check |
| `/ao-research` | Low-token deep research + wait for clear scope before editing |
| `/ao-resume` | Compact `<12`-line checkpoint and low-token resume |
| `/ao-hygiene` | Minimal diffs and high-signal comments only |
| `/ao-scrape` | Symbol map, capped search, and line slicer (`scripts/scrape-code.mjs`) |

## Verify locally

```bash
node --test scripts/*.test.mjs
node scripts/check-refs.mjs
node scripts/token-budget.mjs
```

## Developer

Built by [Flynn-1](https://github.com/Flynn-1).

## License

MIT — see [LICENSE](LICENSE).
