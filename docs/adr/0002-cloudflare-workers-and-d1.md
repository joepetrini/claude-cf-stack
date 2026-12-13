# 0002. Run on Cloudflare Workers with D1

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Side projects and small apps die of operations: servers to patch, containers to build, a database to size, a CDN and TLS to wire up, a bill that runs while nobody uses the app. We want to go from idea to a live URL in minutes and pay nothing until the app is used.

## Decision

The app is one Cloudflare Worker (`src/index.tsx`) with one D1 database (managed SQLite) bound to it as `DB`. Static files are served from `public/` by Workers static assets. Scheduled work uses Cron Triggers. Further Cloudflare services (R2, KV, Queues, Durable Objects, Workers AI) are added as bindings in `wrangler.jsonc` when a feature needs them, each with its own ADR.

## Consequences

- `wrangler dev` runs the real runtime locally with a local SQLite copy, so local behaviour matches live.
- Deploying is `wrangler deploy`: seconds, global, with `wrangler rollback` to undo.
- The free plan covers a side project: 100,000 requests a day and 5 GB of D1 storage (Cloudflare's pricing page, December 2026).
- Limits to design around: each request has a CPU-time limit and there are no background threads, so long work goes to a cron, a Queue or a Workflow. D1 has one writer per database and a size cap (10 GB on the paid plan). The runtime is V8 with web-standard APIs and `nodejs_compat`, not full Node: packages with native code do not work.
- The app code is portable (Hono runs on Node, Bun and Deno; Drizzle speaks Postgres). The bindings are Cloudflare's.
