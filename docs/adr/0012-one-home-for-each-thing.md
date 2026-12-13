# 0012. One home for each thing (DRY)

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

"Don't repeat yourself" fails in practice because nobody knows where the shared version lives, so each change writes its own. Agents are worse at this than people: they write a fresh helper rather than search for one.

## Decision

Every kind of shared thing has exactly one home. Before writing something new, look there; if it is missing, add it there, not beside your change.

| Thing | Its one home |
|---|---|
| Table and column definitions | `src/db/schema.ts` |
| Reading rows for a page | `src/db/reads.ts` |
| Writing rows | the feature's `actions.ts` (one writer per table) |
| A decision, count or ordering | a function in `src/rules/` |
| Date arithmetic and day strings | `src/rules/dates.ts` |
| How a value is written on screen | `src/ui/format.ts` |
| A visual shape | `src/ui/kit.tsx` and its block in `public/css/app.css` |
| Colours, spacing, fonts | the `:root` variables in `public/css/app.css` |
| Reading and checking a form | the feature's `form.ts` (a Zod schema) through `readForm`; an agent's tool call goes through the same schema with `check` |
| What an agent can do | `src/features/mcp/tools.ts`, each tool calling a rule or an action |
| Ending a POST | `handleWrite` in `src/http/write.ts` |
| The app's name and time zone, the page frame | `vars` in `wrangler.jsonc`, `shellFor`, `Layout` |
| Calling an outside service | one file in `src/http/` per service |
| Test data | builders in `test/fixtures.ts` |
| A new feature's shape | `scripts/new-feature.mjs` (ADR 0013) |

## Consequences

- To change how something works, there is one place to change it.
- The `reviewer` agent greps for the body of every new small function to find an existing one, and flags a second home for anything in the table.
- When the table is missing a kind of thing, add a row here in the same change.
