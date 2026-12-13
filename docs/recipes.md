# Recipes

Step by step, for people and agents. Each ends with `just check` passing and a look at the page in `just dev`.

## Add a feature

1. `just feature notes`. This writes `src/features/notes/{routes,views}.tsx`, `src/rules/notes.ts` and `test/notes.test.ts`, mounts `/notes` and adds it to the menu.
2. **Table.** Add it to `src/db/schema.ts` (copy the shape of `tasks`: a text `id`, `createdAt` with a default). Then `just migration` and `just reset`. Add sample rows to `db/seed.sql`.
3. **Read.** Add `loadNotes(db)` to `src/db/reads.ts`. Make the rule's item type match the row (or `import type` the row shape into the rule as a plain type).
4. **Rule.** Put every decision in `src/rules/notes.ts`: what is shown, in what order, the counts. Add a test row for each case in `test/notes.test.ts`.
5. **Page.** In `routes.tsx`, swap `[]` for `await loadNotes(c.var.db)`. Lay the page out in `views.tsx` from `src/ui/kit.tsx` only.
6. **Writes**, if it has any:
   - a Zod schema in `src/features/notes/form.ts`;
   - one function per write in `src/features/notes/actions.ts` (throw `Refused` with a plain message when it can't be done);
   - a region in `views.tsx`: a component with an `id` that holds everything a write can change;
   - a POST in `routes.tsx` per write, each `handleWrite(c, { run, back, region })`, exactly as in `src/features/tasks/routes.tsx`.
7. Add the feature's row to `docs/architecture.md`.

## Change a table

1. Edit `src/db/schema.ts`.
2. `just migration`: a new file appears in `migrations/`. Read it. Never edit one that has been applied live (ADR 0004).
3. `just reset`, update `db/seed.sql` if needed, then `just check`.
4. Removing or renaming a column that live code reads: add the new one first and ship, then remove the old one in a later change.

## Add a kit component

1. Add the component to `src/ui/kit.tsx`, with a one-line comment saying what it is for.
2. Add its CSS block to `public/css/app.css`, in the same order as the kit, using the `:root` variables.
3. Use it. If an existing page hand-writes the same shape, switch it in the same change.

## Give agents a tool

1. Add an entry to `TOOLS` in `src/features/mcp/tools.ts`: a `name` in snake_case, a `title`, a `description` that says what it does and when not to call it, `kind` (`read` or `write`), and a Zod `input` with a `.describe()` on each field.
2. In `run`, do what a route would: read with `src/db/reads.ts` and return what a rule decided, or call one action. Never query the database here. For a write, check the input with the form's schema: `check(noteForm, { ... })`.
3. Make write tools safe to repeat: take the state wanted (`done: true`), not a toggle.
4. Return plain data the agent can use, including ids it needs for the next call.
5. Try it: `just dev`, then `just mcp-call tools/call '{"name":"your_tool","arguments":{...}}'`. In Claude Code, `/mcp` reconnects to pick up the new tool.

## Add a scheduled job

1. Add the schedule to `triggers.crons` in `wrangler.jsonc`.
2. In `scheduled` in `src/index.tsx`: read, let a rule pick the work, call an action. With several crons, branch on `controller.cron`.
3. Try it: `just dev-cron`, then open `http://localhost:8787/__scheduled?cron=0+3+*+*+*`.

## Call an outside API

1. Write an ADR: which service, why, what is sent to it.
2. Add the key to `.dev.vars.example` (no value), to your `.dev.vars`, and live with `pnpm wrangler secret put EXAMPLE_API_KEY`. Run `pnpm types`.
3. Make one file, `src/http/example.ts`, the only place that calls the service. When the key is unset it returns a stand-in answer, so the app runs without it.
4. Call it from an action, never from a rule or a view.

## Add a binding (R2, KV, Queues, Workers AI)

1. Add it to `wrangler.jsonc` and create the resource (`pnpm wrangler r2 bucket create …`, and so on).
2. `pnpm types` so `c.env.NAME` is typed.
3. Use it from an action or from `src/http/`, never from a rule. Write an ADR.

## Replace the sample app

Keep `tasks` until your first feature is working: it is the reference. Then delete `src/features/tasks`, `src/rules/tasks.ts`, `test/tasks.test.ts`, its table in `schema.ts` (plus a new migration), its rows in `db/seed.sql`, its line in `src/index.tsx` and `src/ui/layout.tsx`, and its row in `docs/architecture.md`. Point `home` at your own rule.
