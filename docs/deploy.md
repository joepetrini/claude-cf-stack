# Deploy

The app runs as one Cloudflare Worker with one D1 database. Deploying is a person's step: agents are denied it (`.claude/settings.json`).

## The first time

1. Make a free Cloudflare account at https://dash.cloudflare.com/sign-up.
2. Sign in: `just login` opens a browser. Several Cloudflare accounts, a headless machine, or a scoped token? See [cloudflare-auth.md](cloudflare-auth.md) for the other ways. `just whoami` shows which account you are on.
3. Name the app and create its database: `just cloud-init my-app`. This renames the Worker and database in `wrangler.jsonc` and `package.json`, creates the D1 database on your account, and writes its id into `wrangler.jsonc`. Commit the change.
4. Ship: `just ship`. It runs `pnpm check`, applies every migration to the live database, then deploys. The first deploy may ask you to choose a `workers.dev` subdomain.
5. Open `https://my-app.<your-subdomain>.workers.dev`. The live database starts empty (the seed is local only).

## Every time after

`just ship`. It refuses to deploy if the gate fails. New migrations are applied before the new code goes live.

## Your own domain

Add the domain to Cloudflare, then in `wrangler.jsonc`:

```jsonc
"routes": [{ "pattern": "app.example.com", "custom_domain": true }]
```

and `just ship`. Cloudflare issues the certificate.

## Deploy from GitHub

`.github/workflows/deploy.yml` deploys when you press Run workflow on GitHub, using a scoped API token kept in the repository's secrets. Setup is in [cloudflare-auth.md](cloudflare-auth.md#4-deploy-from-github-actions).

## Secrets

`pnpm wrangler secret put NAME` sets one on the live Worker. List them with `pnpm wrangler secret list`. Locally they come from `.dev.vars`.

## When something goes wrong

| To | Run |
|---|---|
| See live logs | `just tail` |
| Put back the previous deploy | `just rollback` |
| See deploys | `pnpm wrangler deployments list` |
| Query the live database | `pnpm wrangler d1 execute DB --remote --command "select count(*) from tasks"` |
| Restore the live database to a point in time | `pnpm wrangler d1 time-travel restore DB --timestamp=<ISO time>` (D1 keeps 30 days on the paid plan, 7 on free) |

Before a risky schema change, note the time, or run `pnpm wrangler d1 time-travel info DB` and keep the bookmark it prints, so you know where to restore to.
