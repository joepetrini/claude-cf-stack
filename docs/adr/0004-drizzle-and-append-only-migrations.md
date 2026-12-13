# 0004. Drizzle for the schema and queries; migrations are append-only

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

We want the database schema, the queries and the TypeScript types to agree without writing them three times, and we want schema changes to reach the live database safely.

## Decision

- The whole data model is one file, `src/db/schema.ts`, written with Drizzle. It is exempt from the size limit because it is declarations, not logic.
- `pnpm db:generate` (`just migration`) writes the next SQL migration into `migrations/` from the difference. Migrations are **append-only**: once a migration has been applied to the live database, it is never edited, renamed or regenerated. A mistake is fixed by a new migration.
- Wrangler applies migrations (`wrangler d1 migrations apply DB --local` or `--remote`) and records which have run in the database's `d1_migrations` table.
- Queries use Drizzle's query builder. Reads for pages live in `src/db/reads.ts`; writes live in each feature's `actions.ts` (ADR 0005).

## Consequences

- A renamed column is a compile error everywhere it is used.
- `pnpm ship` applies new migrations to the live database before deploying the code that needs them. A migration that removes or renames a column must be safe for the old code for the few seconds between the two: add first, deploy, then remove in a later change.
- Local data is disposable: `just reset` rebuilds it from the migrations and `db/seed.sql`. Live data is not: see `docs/deploy.md` for backups (D1 Time Travel) before risky changes.
