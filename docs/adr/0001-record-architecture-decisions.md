# 0001. Record decisions as ADRs

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

A codebase that is changed by several people and by AI agents loses the reasons behind it fast. Code says what was done, not why, and not what was considered and turned down. Without the why, the next change undoes a good decision by accident, or an agent "improves" something that was deliberate.

## Decision

Every decision that shapes how the app is built gets a short Architecture Decision Record in `docs/adr/`, numbered, in the format of `template.md`. CLAUDE.md tells agents to read the index before changing structure, and to write a new ADR when they make such a choice.

## Consequences

- One page per decision, so they stay readable. The index in `docs/adr/README.md` is the summary.
- Reversing a decision is allowed and normal: write a new ADR and mark the old one superseded.
- The `docs-keeper` agent checks that a change which makes a decision comes with its ADR.
