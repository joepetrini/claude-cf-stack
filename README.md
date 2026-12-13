# claude-cf-stack

A starting point for web apps on Cloudflare Workers, set up so that Claude Code can build features quickly without the codebase turning into a mess.

- **The stack:** Cloudflare Workers, D1 (SQLite), Hono with server-rendered JSX, htmx, Drizzle, Zod. TypeScript all the way through, one repo, no front-end build.
- **The guardrails:** one gate (`just check`: Biome, tsc, Vitest and a 400-line file limit) that runs in seconds, locally, before each push and in CI. Lint rules stop a page from touching the database or a rule from importing the web framework.
- **The brief for agents:** `CLAUDE.md`, seventeen short [ADRs](docs/adr/README.md), step-by-step [recipes](docs/recipes.md), and five subagents to hand work to, each on the model that fits the job: Opus plans, Sonnet builds, Haiku checks.
- **A working sample:** a small task list that shows every pattern: pages, an htmx form with validation, writes, pure rules with table tests, and a nightly cron job.
- **An agent layer:** an MCP endpoint at `/mcp`, so Claude (or any agent) can use the app: read the board, add a task, mark one done. Its tools reuse the same rules and actions as the pages, so the agent and the UI never disagree. Adding a tool is a few lines.

## Five minutes to a running app

You need [Node 22+](https://nodejs.org), [pnpm](https://pnpm.io/installation) (`npm install -g pnpm`), and, optionally, [just](https://github.com/casey/just) (`brew install just`). Nothing else: no Cloudflare account or secrets until you deploy.

```sh
gh repo create my-app --template joepetrini/claude-cf-stack --private --clone
cd my-app
just setup        # or: pnpm install && pnpm db:reset && pnpm check
just dev          # or: pnpm dev
```

Open http://localhost:8787. You have a task list running on the real Workers runtime, with a local SQLite database and sample data. Save a file and the page reloads.

No `gh`? Click **Use this template** on GitHub, or `git clone https://github.com/joepetrini/claude-cf-stack my-app`.

## Put it live

```sh
just login                   # once: opens a browser to sign in to Cloudflare (a free account is fine)
just cloud-init my-app       # once: names the app and creates its database on your account
just ship                    # check, migrate the live database, deploy
```

It is now at `https://my-app.<your-subdomain>.workers.dev`. Run `just ship` after each change. Custom domains, secrets, logs, rollback and restoring the database are in [docs/deploy.md](docs/deploy.md).

`just login` is the simplest way in. [docs/cloudflare-auth.md](docs/cloudflare-auth.md) covers the others: named auth profiles when you have work and personal accounts on one machine, a project API token scoped to just this app (kept in a git-ignored `.cloudflare.env` that `just` loads), and a one-button deploy from GitHub Actions.

## Give your app to an agent

Every app made from this template speaks MCP. With `just dev` running:

```sh
just mcp-call tools/list                                                     # what an agent can do
just mcp-call tools/call '{"name":"add_task","arguments":{"title":"From an agent"}}'
```

Claude Code opened in the folder offers to connect to it (the repo's `.mcp.json`), so you can ask *"what's overdue? add a task to renew the domain, due Friday"* while you build. Live, set a key with `pnpm wrangler secret put MCP_KEY` and connect with `claude mcp add --transport http my-app https://my-app.<subdomain>.workers.dev/mcp --header "Authorization: Bearer <key>"`.

A tool is a short entry in `src/features/mcp/tools.ts` that calls a rule or an action the pages already use. [docs/agents.md](docs/agents.md) covers clients, keys and how it works; [ADR 0017](docs/adr/0017-an-agent-layer-over-mcp.md) the reasoning.

## Build with Claude Code

Open Claude Code in the folder (`claude`). It reads `CLAUDE.md` first, which tells it the stack, the rules, the commands and what "done" means. On a fresh clone you can just say *"Follow the first-run steps in CLAUDE.md"*.

Then ask for features, and let it delegate:

> Use feature-builder to add a Notes page: each note has a title and a body, newest first, with a form to add one and a button to delete one.

> Have the reviewer look at the uncommitted changes, then docs-keeper.

> Use app-walker to check every page still works.

For anything bigger, plan first:

> Plan a reading list with tags and a weekly summary email draft. Split it into feature-builder tasks.

### Spend Opus where it counts

Opus plans and handles the hard parts; Sonnet writes most of the code; Haiku does the mechanical checks ([ADR 0015](docs/adr/0015-model-choice.md)). Most of a session's tokens go on reading and writing code, so moving that to Sonnet cuts the cost a lot, while the decisions that are expensive to get wrong still get Opus.

- **Opus in the main session** (`/model opus`): it plans, writes short briefs, delegates each feature to `feature-builder`, and reviews what comes back. The builder's code never passes through the expensive context.
- **Sonnet in the main session** (`/model sonnet`, cheapest): it calls `architect` on Opus for plans, schema changes and bugs it can't crack, and does the rest itself or through `feature-builder`.
- **Escalate, don't start high:** when a Sonnet agent fails, that one task goes to `architect` for a diagnosis, then back to a fresh builder.

The subagents live in `.claude/agents/`, each with its model pinned in its `model:` line:

| Agent | Model | Does |
|---|---|---|
| `architect` | Opus | Plans work that spans features or changes the schema, as builder-sized tasks; diagnoses bugs a Sonnet agent couldn't fix; reads risky changes adversarially. Changes nothing. |
| `feature-builder` | Sonnet | Builds one feature end to end from a few sentences: table, migration, read, rule and tests, page, writes. Runs the gate and loads its pages. |
| `reviewer` | Sonnet | Reads a change for what the gate can't see: the same knowledge written twice, pages that bypass the UI kit, logic in the wrong layer, docs left behind. Changes nothing. |
| `docs-keeper` | Haiku | Brings the architecture page, recipes, ADR index and CLAUDE.md in line with a change, and drafts an ADR for any decision it made. |
| `app-walker` | Haiku | Starts the app, loads every address, posts every form with and without htmx, and reports what broke. |

A good loop: plan in the main session (or with `architect`), hand each feature to `feature-builder`, run `reviewer` and fix what it finds, run `docs-keeper`, look at the page yourself, commit, `just ship`.

`.claude/settings.json` lets agents run the safe commands without asking, and denies the live ones: deploying, `--remote` database commands, secrets and reading `.dev.vars`. Shipping stays your step.

## Commands

`just` lists them all. Each wraps a pnpm script, so `pnpm <script>` works without just.

| | Does |
|---|---|
| `just setup` | First run: install, build the local database, run the gate. |
| `just dev` | The app at http://localhost:8787. `just dev-cron` also lets you fire the cron job by hand. |
| `just check` | The gate. `just fix` formats and applies safe lint fixes first. |
| `just feature notes` | Start a feature in the house shape: route, view, rule, test, menu entry. |
| `just migration` | After editing `src/db/schema.ts`: write the next SQL migration. |
| `just reset` | Rebuild the local database from the migrations and `db/seed.sql`. |
| `just sql "select * from tasks"` | Query the local database. |
| `just map` | Every address, the file and line that handles it, and what it calls. |
| `just mcp-call tools/list` | Call the app's MCP endpoint, as an agent would. |
| `just ship` | Check, migrate the live database, deploy. |
| `just login`, `just whoami` | Sign in to Cloudflare; show which account you're on. |
| `just tail`, `just rollback` | Live logs; put back the previous deploy. |

## How it is put together

```
src/
  index.tsx            the whole app on one screen: middleware, routes, error pages, cron
  db/                  schema.ts (the data model), reads.ts (the read path), client.ts
  rules/               pure decisions: plain data in, plain data out, tested as tables
  http/                request helpers: handleWrite, readForm, one file per outside service
  ui/                  kit.tsx (every shape a page uses), layout.tsx, format.ts
  features/<name>/     routes.tsx, views.tsx, actions.ts (its writes), form.ts (its Zod schema)
  features/mcp/        the agent layer: the /mcp endpoint, its key check and its tools
test/                  rule tests and fixtures
migrations/            SQL, append-only
db/seed.sql            local sample data
public/                css/app.css (the whole look), js/htmx.min.js
docs/                  architecture, recipes, agents, deploy, cloudflare-auth, adr/
.claude/               agents/ (architect, feature-builder, reviewer, docs-keeper, app-walker) and settings.json
```

A page is read, then rule, then view. A write is a form that posts, then one action, then the changed region re-rendered. [docs/architecture.md](docs/architecture.md) has the details, and [docs/adr/](docs/adr/README.md) has the reasons, including how the code stays DRY: [one home for each thing](docs/adr/0012-one-home-for-each-thing.md), and [when to extract](docs/adr/0014-when-to-extract.md).

## Make it yours

1. Set `APP_NAME` and `TIME_ZONE` in `wrangler.jsonc`, and the colours at the top of `public/css/app.css`.
2. Build your first feature with `just feature` or `feature-builder`.
3. Once it works, delete the sample (see "Replace the sample app" in [docs/recipes.md](docs/recipes.md)).
4. Rewrite the first paragraph of `CLAUDE.md` to describe your app, and add your own rules as you make them.

## License

MIT
