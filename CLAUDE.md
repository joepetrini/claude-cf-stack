# CLAUDE.md

A web app on Cloudflare Workers: Hono JSX pages rendered on the server, htmx for interactivity, Drizzle on D1 (SQLite), Zod for forms, Biome, Vitest, pnpm. The sample feature is a task list (`src/features/tasks`); it is the worked example of every pattern here.

Read before changing code:

- `docs/architecture.md`: how a request is answered, the layers, every folder and feature.
- `docs/recipes.md`: step-by-step for adding a feature, a table, a kit component, a cron job, an outside API.
- `docs/adr/README.md`: the decisions behind all of it. Follow them; to go against one, write a new ADR.
- `docs/agents.md`: the MCP endpoint at `/mcp` that lets AI agents use the app, and how to connect a client.
- `docs/deploy.md`: the live Worker and database. Read before anything that touches them.

## First run in a fresh clone

Do these in order and stop at the first failure:

1. `pnpm install`. It also turns on the pre-push hook.
2. `test -f .dev.vars || cp .dev.vars.example .dev.vars` (the local MCP key), then `pnpm db:reset`: builds the local database from `migrations/` and `db/seed.sql`.
3. `pnpm check`: must end with a `Size:` line and no errors.
4. `pnpm dev` (run it in the background), then `curl -s -o /dev/null -w '%{http_code}' http://localhost:8787/tasks` must print `200`.

Nothing here needs a Cloudflare account or a secret. To go live, the person follows `docs/deploy.md`: you can't, because signing in and deploying are theirs. `docs/cloudflare-auth.md` lists the ways to sign in (browser login, auth profiles, a project API token in `.cloudflare.env`, GitHub Actions); point them to it, and suggest `! just login` for the simplest. You may run `just whoami` to see which account is in use.

## Rules

1. **Each layer has one job** (ADR 0005). A route parses the request and answers; it never touches the database. Reads for pages are in `src/db/reads.ts`. Decisions (who is in a list, in what order, what a number is) are pure functions in `src/rules/`. Writes are in the feature's `actions.ts`. Views lay out what a rule returned; they don't filter, sort or count. Biome enforces the imports.
2. **One home for each thing** (ADR 0012). Before writing a helper, a format, a constant or a component, look in its home (the table in ADR 0012) and use what is there. If it is missing, add it there, not beside your change. A second copy of a piece of knowledge is a bug (ADR 0014).
3. **Build pages from the kit** (`src/ui/kit.tsx`, ADR 0008). Never hand-write `<table>`, `<form>`, `class="card"` or a banner in a view. If a page needs a new shape, add it to the kit with its CSS block in `public/css/app.css` first.
4. **Every POST ends in `handleWrite`** (`src/http/write.ts`, ADR 0003): forms are read with `readForm` and a Zod schema in the feature's `form.ts`; an action that can't do what was asked throws `Refused` with a plain message; htmx gets the region re-rendered, a plain post is redirected back.
5. **New features start from the scaffold**: `just feature <name>` (ADR 0013), then "Add a feature" in `docs/recipes.md`.
6. **Schema changes** (ADR 0004): edit `src/db/schema.ts`, run `pnpm db:generate`, read the new file in `migrations/`, then `pnpm db:reset`. Never edit, rename or delete a migration that is already in git.
7. **No file over 400 lines** (ADR 0007). Split it by job; never raise the limit.
8. **Imports go at the top of the file.** No dynamic or function-local imports.
9. **Never touch the live app or its credentials.** Don't run `pnpm ship`, `wrangler deploy`, `wrangler secret`, `wrangler login`, or anything with `--remote`; don't read `.dev.vars` or `.cloudflare.env`. `.claude/settings.json` denies them. Tell the person what to run instead.
10. **Agents use the app through `/mcp`** (ADR 0017). A tool in `src/features/mcp/tools.ts` is an adapter like a route: it calls a read, a rule or one action, never the database, and a write checks its input with the form's schema (`check`). When a feature gains a write people would want from a chat, add a tool ("Give agents a tool" in `docs/recipes.md`).
11. **No new outside service, binding or library without an ADR** (`docs/adr/template.md`). Each outside service is called from one file in `src/http/`.
12. **Small over complete** (ADR 0011). Build what was asked; say what you left out.

## Commands

`just` lists every recipe; each wraps a pnpm script.

| just | pnpm | Does |
|---|---|---|
| `just setup` | | First run: install, local database, gate. |
| `just dev` | `pnpm dev` | The app at http://localhost:8787, reloading on save. |
| `just check` | `pnpm check` | The whole gate: binding types, Biome, tsc, Vitest, the size limit. A few seconds. |
| `just fix` | `pnpm fix` | Format and apply safe lint fixes. Run it before `check`. |
| `just feature notes` | `pnpm feature notes` | Start a feature in the house shape. |
| `just migration` | `pnpm db:generate` | Write the next migration from `src/db/schema.ts`. |
| `just reset` | `pnpm db:reset` | Rebuild the local database with sample data. |
| `just sql "select …"` | | Query the local database. |
| `just map` | `pnpm map` | Every address, the file and line that handles it, what it calls. |
| `just size` | `pnpm size` | Line count and the change since the last commit. |
| `just mcp-call tools/list` | | Call the app's MCP endpoint (with `just dev` running). |
| `just ship` | `pnpm ship` | The person's step: check, migrate live, deploy. |

## Testing

Tests cover `src/rules/` only, as tables, through the builders in `test/fixtures.ts` and its fixed `NOW` (ADR 0006). When a rule changes, add a row. Don't write tests for views or routes: run `pnpm dev` and look at the page.

**Done** means: `pnpm check` passed, you loaded every page you changed and it answered 200 with what you expected, and the docs say what is now true (the feature row in `docs/architecture.md`, an ADR for any decision).

## Agents and models

Match the model to the cost of being wrong (ADR 0015). Opus plans and handles the hard parts; Sonnet writes most of the code; Haiku does the mechanical checks. The agents are in `.claude/agents/`, each with its model pinned.

- `architect` (Opus, read-only): plans work that spans features or changes the schema, splitting it into builder-sized tasks; diagnoses a bug a Sonnet agent couldn't fix; reads a risky change adversarially.
- `feature-builder` (Sonnet): builds one feature end to end from a brief of a few sentences, following "Add a feature". One feature per run.
- `reviewer` (Sonnet, read-only): reads a change for what the gate can't see: repetition, kit bypasses, logic in the wrong layer. Run it before every commit.
- `docs-keeper` (Haiku): brings `docs/architecture.md`, the recipes, the ADR index and this file in line with a change, and drafts an ADR for any decision in it.
- `app-walker` (Haiku): starts the app, loads every address `pnpm map` lists, and reports anything that fails or looks broken.

How to work:

1. **Plan before code** when a request touches more than one feature or the schema: plan it yourself if you are on Opus, or ask `architect` if you are on Sonnet. The plan is a list of builder-sized tasks in order.
2. **Delegate the bulk.** Hand each task to `feature-builder` with a brief: what the page shows, what each button does, the files it should touch. Don't write a whole feature in the main session.
3. **Escalate, don't start high.** If a Sonnet agent fails or comes back thin, send that one task to `architect` for a diagnosis, then to a fresh `feature-builder` with it. Never fan out Opus agents speculatively.
4. **Review, then document.** `reviewer`, fix what it marks "Fix before commit", then `docs-keeper`, then look at the page yourself.
5. Agents report summaries (files, addresses, findings), never whole files or full command output. Before launching more than three agents at once, tell the person and wait.

## Commits

A subject under 72 characters saying what changed, a blank line, then a body saying why and what was left out. One change per commit. Commit only when the person asks.
