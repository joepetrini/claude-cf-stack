# 0010. Claude Code works through CLAUDE.md, subagents and one gate

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

An AI agent is fast but takes the nearest pattern, forgets the reasons, and stops when something "looks done". To keep pace without losing quality, it needs the rules written down, a check it can run itself, and clear limits on what it may touch.

## Decision

- `CLAUDE.md` is the agent's standing brief: the stack, the rules, the commands, what "done" means. `AGENTS.md` links to it for other agents. Keep it short; detail goes in `docs/`.
- Subagents in `.claude/agents/` do the delegated work, each with its own instructions, tools and model:
  - `architect` (Opus) plans cross-cutting work and solves the hard problems;
  - `feature-builder` builds one feature end to end;
  - `reviewer` reads a change for what the gate can't see, and changes nothing;
  - `docs-keeper` brings the docs and ADRs in line with a change;
  - `app-walker` runs the app and checks every page answers.
  The main session plans, delegates, and reviews what comes back. Which model does what is ADR 0015.
- One gate, `pnpm check`, runs in seconds. Agents run it after every change; the pre-push hook and CI run it again.
- `.claude/settings.json` lets agents run the safe commands without asking and denies the live ones: deploying, `--remote` database commands, secrets. Shipping is a person's step (`just ship`).

## Consequences

- A new contributor, person or agent, gets the same brief.
- The rules in CLAUDE.md must match the code. When a rule changes, CLAUDE.md, the ADR and the gate change in the same commit.
