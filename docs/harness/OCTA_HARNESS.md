# Sync Octa CLI Harness

The harness applies to 8 CLI agents. Each has a native skills/config directory and a
shared 28-point rule set.

| CLI | Config dir | Skills dir | Rule file |
| --- | --- | --- | --- |
| claude code | `.claude/` | `.claude/skills/` | `CLAUDE.md` |
| codex cli | `.codex/` | `.codex/skills/` | `AGENTS.md` |
| google antigravity cli | `.agents/` | `.agents/skills/` | `GEMINI.md` |
| kimi code cli | `.kimi/` | `.kimi/skills/` | `AGENTS.md` |
| grok build cli | `.grok/` | `.grok/skills/` | `AGENTS.md` |
| opencode cli v2 | `.opencode/` | `.opencode/skills/` | `AGENTS.md` |
| freebuff cli | `.freebuff/` | `.freebuff/skills/` | `AGENTS.md` |
| command code cli | `.commandcode/` | `.commandcode/skills/` | `AGENTS.md` |

## Context automation (zero manual human intervention)

`scripts/check_arch_staleness.sh` runs the pre-session and post-session refresh. It embeds
`scripts/pre_session.sh` and `scripts/post_session.sh`, so one command is enough:

- Before edits (no active session) → pre: scan repo for new/changed files since the last
  snapshot, index them, load handoff + lessons.
- After edits (active session) → post: mirror CLAUDE.md/AGENTS.md/GEMINI.md, write the
  changelog ledger, update PLAN/TASKLIST, snapshot the session.

## Rule-file mirror

CLAUDE.md, AGENTS.md, and GEMINI.md are one logical file kept byte-identical. Editing any
one mirrors to the other two. The mirror runs at pre/post session and in `.githooks/pre-commit`.
