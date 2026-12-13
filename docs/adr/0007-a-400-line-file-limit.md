# 0007. No code file over 400 lines

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Long files do several jobs, hide repetition, and are hard for people and agents to read whole. Nobody notices a file growing unless a number is watched.

## Decision

`scripts/size.mjs` (part of `pnpm check`) fails when any `.ts` or `.tsx` file under `src/` passes 400 lines, and prints the total with the change since the last commit. `src/db/schema.ts` is exempt (ADR 0004). A file may be listed in `OVER` with a ceiling while it is being split; the ceiling may only go down, and is never raised.

## Consequences

- When a file nears the limit, split it by job: `views.tsx` into `views.tsx` and `list-views.tsx`, say. Never raise the limit to get a change through.
- The line count since the last commit is a quick check on whether a change was bigger than it needed to be.
