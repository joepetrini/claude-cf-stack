# 0013. New features start from the scaffold

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Copying an existing feature to start a new one copies its specifics too, and each copy drifts. A fixed starting shape keeps every feature laid out the same, which makes the codebase predictable for people and agents.

## Decision

A new feature starts with `just feature <name>` (`scripts/new-feature.mjs`). It writes the route, the view, the rule and its test, mounts the router in `src/index.tsx` and adds the menu entry, using the kit and the layering of ADR 0005, and the result passes `pnpm check` as it is. The builder then follows "Add a feature" in `docs/recipes.md`. `src/features/tasks/` is the worked example of a finished feature.

## Consequences

- Every feature has the same files in the same places, so `pnpm map` and the docs stay accurate.
- When the house shape changes, change the scaffold in the same commit, so new features get the new shape.
