# Architecture

One page. Update it in the same change as any new folder, boundary or feature. Why it is this way is in [adr/](adr/README.md).

To find where an address is handled, run `just map` (or `just map tasks`): every address, the file and line that answers it, and the actions and rules it calls.

## How a request is answered

```
request
  → public/            a file in public/ (CSS, htmx, icons) is served before the Worker runs
  → withDb             a database handle on c.var.db (src/http/context.ts)
  → feature route      parse the request
      page:   read (src/db/reads.ts) → rule (src/rules/) → view (src/features/<f>/views.tsx, from the kit)
      write:  handleWrite → one action (actions.ts) → the region re-rendered (htmx) or a redirect back
  → notFound / onError the two error pages (src/index.tsx)
```

The timed job: Cloudflare calls `scheduled` in `src/index.tsx` on the cron in `wrangler.jsonc`. It works the same way: read, a rule decides, an action writes.

## The layers

| Layer | Its one job |
|---|---|
| Route | Parses the request and answers. Never touches the database. |
| Read | Loads plain rows for a page. |
| Rule | Decides who is in a list, in what order, and what a number is. Pure. |
| Action | The only place a feature writes. |
| View | Lays out what a rule returned, from the kit. Doesn't filter, sort or count. |

Biome enforces the imports (`biome.json`, ADR 0005).

## Folders

| Path | Holds |
|---|---|
| `src/index.tsx` | The whole app on one screen: middleware, where each feature is mounted, the error pages and the timed job. |
| `src/db/schema.ts` | The data model, one file. |
| `src/db/client.ts` | `getDb` and `newId`. |
| `src/db/reads.ts` | The read path for pages. |
| `src/rules/` | Pure logic: `dates.ts` (days as `YYYY-MM-DD`), `tasks.ts` (the sample feature's decisions). |
| `src/http/` | `context.ts` (`AppEnv`, `withDb`, `todayFor`, `shellFor`), `write.ts` (`handleWrite`, `readForm`, `Refused`). One file per outside service when you add one. |
| `src/ui/` | `kit.tsx` (every shape a page uses), `layout.tsx` (the page frame and the menu), `format.ts` (how values are written). |
| `src/features/<name>/` | `routes.tsx`, `views.tsx`, and `actions.ts` and `form.ts` if it writes. |
| `test/` | `fixtures.ts` (builders, a fixed `NOW`) and one test file per rule file. |
| `migrations/` | SQL written by `just migration`. Append-only (ADR 0004). |
| `db/seed.sql` | Sample data for the local database. |
| `public/` | `css/app.css` (the whole look), `js/htmx.min.js` (vendored), `favicon.svg`. |
| `scripts/` | `size.mjs` (the 400-line gate), `map.mjs`, `new-feature.mjs` (the scaffold), `cloud-init.mjs`, `vendor.mjs`. |
| `.claude/` | `agents/` (the five subagents, models in ADR 0015) and `settings.json` (what agents may run). |

## Features

| Feature | Addresses | Shows |
|---|---|---|
| `home` | `/` | Today's numbers and the next five tasks. |
| `tasks` | `/tasks`, `POST /tasks`, `POST /tasks/:id/toggle`, `POST /tasks/:id/remove` | The sample feature: add, finish, reopen and remove tasks, most urgent first, with counts. Rules: `rules/tasks.ts`. The nightly job removes tasks finished 30 or more days ago. |
