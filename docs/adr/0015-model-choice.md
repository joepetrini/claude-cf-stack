# 0015. Opus plans and solves the hard parts; Sonnet writes most of the code

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Most tokens in a session go on reading files and writing code. Writing code against a clear plan is work Sonnet does well at a fraction of Opus's cost. The expensive mistakes come earlier and elsewhere: a plan that fights the architecture, a schema change that breaks live data, a bug nobody can find. That is where Opus earns its price. Mechanical checks (load every page, update a table in the docs) need neither.

## Decision

Match the model to the cost of being wrong, and start cheap.

| Work | Model | Who |
|---|---|---|
| Framing the request, planning, choosing between approaches, reviewing what comes back | Opus | the main session, or `architect` when the main session runs Sonnet |
| Plans that span features or change the schema; debugging that survived a Sonnet attempt; adversarial review of a risky change | Opus | `architect` |
| Building a feature against a clear brief: schema, rules, tests, pages, writes | Sonnet | `feature-builder` |
| Reading a diff for repetition, kit bypasses, wrong layers | Sonnet | `reviewer` |
| Mechanical work with a checkable answer: docs tables, loading every page | Haiku | `docs-keeper`, `app-walker` |

Rules that go with it:

- **Delegate the bulk.** The main session doesn't write a feature itself; it writes a brief of a few sentences and hands it to `feature-builder`. The builder's code never passes through the main session's context, only its short report.
- **Escalate, don't start high.** If a Sonnet agent fails or comes back thin, re-run that one task on the next model up (`architect` for a diagnosis, then a fresh `feature-builder` with the diagnosis). Don't fan out Opus agents speculatively.
- **Short reports.** Every agent reports a summary: files, addresses, findings, decisions. Never whole files or full command output.
- **Big requests get a plan first.** Anything touching more than one feature or the schema goes to Opus (main session or `architect`) for a plan of builder-sized tasks before any code is written.

## Consequences

- Two ways to run a session, both covered: Opus in the main session (plan yourself, delegate building), or Sonnet in the main session (call `architect` for plans and hard problems). Switch with `/model` in Claude Code.
- Each agent's model is pinned in the `model:` line of its file in `.claude/agents/`. Change it there, and update this table.
- Cost follows the work: an afternoon of features is mostly Sonnet tokens, with a few Opus turns for planning and review.
