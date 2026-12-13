# 0016. Four ways to sign in to Cloudflare; tokens live in `.cloudflare.env`, never `.env`

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

People use this template with one personal Cloudflare account, with work and personal accounts on the same machine, on headless machines, and from CI. One sign-in method doesn't fit all of them. Wrangler also copies a project's `.env` into the Worker's environment during `wrangler dev`, so a Cloudflare token kept there would be readable by the app's own code.

## Decision

Support four ways, documented in `docs/cloudflare-auth.md`, with the simplest as the default:

1. `wrangler login` (`just login`), the default.
2. Wrangler's named auth profiles, bound to the project folder on each person's machine, for several accounts.
3. A project API token scoped to one account and to Workers and D1 edit, kept in `.cloudflare.env` (git-ignored, with `.cloudflare.env.example` in the repo). The `justfile` loads it with `set dotenv-filename`, so every `just` command uses it and the Worker never sees it.
4. A manual-trigger GitHub Actions workflow (`.github/workflows/deploy.yml`) using the same kind of token from repository secrets.

`account_id` may be pinned in `wrangler.jsonc` when a user belongs to several accounts. Agents never handle credentials: `.claude/settings.json` denies reading `.cloudflare.env`, `wrangler login`, `wrangler auth token` and `wrangler secret`, and allows `just whoami`.

## Consequences

- A fresh clone still needs no sign-in until the first deploy.
- `pnpm` scripts run directly don't load `.cloudflare.env`; the docs say to use `just` or export the variables.
- Auth profiles are marked experimental in wrangler. If they change, only option 2 in the doc changes.
