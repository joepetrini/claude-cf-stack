# 0006. Test the rules, not the views

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Tests that render pages or call routes are slow to write, break on every wording change, and mostly test the framework. The bugs that matter are in the decisions: what is overdue, what counts, who is in a list.

## Decision

Vitest tests cover `src/rules/` only, through small builders in `test/fixtures.ts` and a fixed `NOW`. Cases are written as tables (`test.each`): when a rule changes, add a row. Views and routes are checked by running the app and looking at the page (`just dev`), which is part of "done".

## Consequences

- The whole suite runs in well under a second, so `pnpm check` can run on every change, every push and in CI.
- Logic that hides in a route or view is untested. That is one more reason it belongs in a rule (ADR 0005).
