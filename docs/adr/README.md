# Architecture decisions

Each file here records one decision: what we chose, why, and what it costs. Read them before you change how the app is built. If you want to go against one, write a new ADR that supersedes it rather than quietly working around it.

| # | Decision | Status |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record decisions as ADRs | Accepted |
| [0002](0002-cloudflare-workers-and-d1.md) | Run on Cloudflare Workers with D1 | Accepted |
| [0003](0003-server-rendered-html-with-htmx.md) | Server-rendered HTML with Hono JSX and htmx, no single-page app | Accepted |
| [0004](0004-drizzle-and-append-only-migrations.md) | Drizzle for the schema and queries; migrations are append-only | Accepted |
| [0005](0005-one-job-per-layer.md) | Each layer has one job, and Biome enforces the boundaries | Accepted |
| [0006](0006-test-the-rules.md) | Test the rules, not the views | Accepted |
| [0007](0007-a-400-line-file-limit.md) | No code file over 400 lines | Accepted |
| [0008](0008-one-ui-kit.md) | Pages are built from one UI kit | Accepted |
| [0009](0009-config-and-secrets.md) | Config in wrangler.jsonc, secrets never in the repo | Accepted |
| [0010](0010-working-with-claude-code.md) | Claude Code works through CLAUDE.md, subagents and one gate | Accepted |
| [0011](0011-small-over-complete.md) | Choose small over complete, and write down the cut | Accepted |
| [0012](0012-one-home-for-each-thing.md) | One home for each thing (DRY) | Accepted |
| [0013](0013-features-start-from-the-scaffold.md) | New features start from the scaffold | Accepted |
| [0014](0014-when-to-extract.md) | Duplicate knowledge is a bug; similar-looking code is not | Accepted |
| [0015](0015-model-choice.md) | Opus plans and solves the hard parts; Sonnet writes most of the code | Accepted |
| [0016](0016-signing-in-to-cloudflare.md) | Four ways to sign in to Cloudflare; tokens live in `.cloudflare.env`, never `.env` | Accepted |
| [0017](0017-an-agent-layer-over-mcp.md) | The agent layer is an MCP endpoint whose tools reuse the rules and actions | Accepted |

## Writing one

Copy [template.md](template.md) to the next number, with a short name: `0018-queue-for-email.md`. Keep it under a page. Add its row above in the same change. An ADR is never edited after it is accepted except to change its Status to `Superseded by 00NN`.

Write one when you:

- add a platform service, a library, or a call to an outside API;
- choose one way of doing something the codebase will repeat;
- decide not to build something someone will expect (the cut, ADR 0011);
- change or reverse an earlier ADR.
