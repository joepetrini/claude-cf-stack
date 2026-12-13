# 0009. Config in wrangler.jsonc, secrets never in the repo

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Config spread across files and environments is hard to follow; secrets in a repo leak.

## Decision

- Everything that is not secret is in `wrangler.jsonc`: bindings, the cron schedule, and `vars` such as `APP_NAME` and `TIME_ZONE`.
- Secrets are set with `pnpm wrangler secret put NAME` for the live Worker, and in `.dev.vars` (git-ignored) locally. `.dev.vars.example` lists every secret the app reads, with no values.
- `pnpm types` (run by `pnpm check`) generates `worker-configuration.d.ts` from `wrangler.jsonc` and `.dev.vars`, so `c.env.NAME` is typed.
- One environment: local and live. A staging environment gets an ADR when it is needed.
- Each outside service is called from exactly one file in `src/http/` (docs/recipes.md), which does nothing when its secret is unset, so the app runs without it.

## Consequences

- A fresh clone runs with no secrets at all.
- Agents are denied reading `.dev.vars` and running `wrangler secret` (`.claude/settings.json`).
