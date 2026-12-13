# 0005. Each layer has one job, and Biome enforces the boundaries

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Apps rot when a page queries the database, a view decides who is in a list, and the same rule is worked out in three places. Agents copy whatever pattern is nearest, so a blurred boundary spreads fast.

## Decision

| Layer | Where | Its one job | May not |
|---|---|---|---|
| Route | `src/features/<f>/routes.tsx` | Parse the request, call a read or an action, pick the view | Import Drizzle, `db/client` or `db/schema` |
| Read | `src/db/reads.ts` | Load plain rows for a page | Decide anything |
| Rule | `src/rules/*.ts` | Decide: who is in a list, in what order, what a number is | Import Hono, Drizzle, `db`, `http`, `ui` or features |
| Action | `src/features/<f>/actions.ts` | The only place a feature writes | Render anything |
| View | `src/features/<f>/views.tsx`, `src/ui/` | Lay out what a rule returned, from the kit | Import the database or actions; filter, sort or count data itself |

The import limits are `noRestrictedImports` overrides in `biome.json`, so `pnpm check` fails when one is crossed.

## Consequences

- Rules are pure and fast to test (ADR 0006). The same rule feeds every page that shows the number, so two pages never disagree.
- A small amount of plumbing per page: read, rule, view. The scaffold (ADR 0013) writes it for you.
- Biome can't see a view calling `.filter()` on data; the `reviewer` agent looks for that.
