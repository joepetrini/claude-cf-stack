# Signing in to Cloudflare

Local development needs no Cloudflare account. You sign in only to create the database (`just cloud-init`) and to deploy (`just ship`). There are four ways; pick by how many Cloudflare accounts you use and where the deploy runs. Check which account you are on at any time with `just whoami`.

| Way | Best for | Scope | Lives in |
|---|---|---|---|
| [1. `wrangler login`](#1-wrangler-login) | One Cloudflare account, deploying from your laptop | Everything your user can do | Your machine (`~/.wrangler`, or the OS keychain) |
| [2. Auth profiles](#2-auth-profiles-several-accounts-on-one-machine) | Several accounts on one machine (work and personal) | Everything that user can do, chosen per folder | Your machine |
| [3. A project API token](#3-a-project-api-token) | Least privilege; a headless box, a container, or an agent session | Only this app's permissions, on one account | `.cloudflare.env` in the project (git-ignored) |
| [4. GitHub Actions](#4-deploy-from-github-actions) | Deploying from CI, by a button | The same token as 3 | GitHub repository secrets |

## 1. wrangler login

```sh
just login           # pnpm wrangler login: opens a browser, you approve, done
just whoami          # which user and account wrangler is using
```

- Add `--use-keyring` to keep the credentials in the OS keychain rather than a plain file: `pnpm wrangler login --use-keyring`.
- On a remote machine or in a container where the browser can't reach `localhost:8976`, use the device flow: `pnpm wrangler login --device`, then open the link it prints on any device.
- `pnpm wrangler logout` signs out.

If your user belongs to more than one account, wrangler asks which one, or fails in a script. Pin it: put `"account_id": "<id>"` at the top of `wrangler.jsonc` (an account id is not a secret; find it with `just whoami` or on the dashboard's Workers page).

## 2. Auth profiles: several accounts on one machine

Wrangler 4.157 and later has named auth profiles (still marked experimental). Each profile is a separate sign-in, and a profile can be bound to a folder, so wrangler in this project always uses the right account without logging out and in.

```sh
pnpm wrangler auth create personal       # sign in as that profile (opens a browser)
pnpm wrangler auth activate personal .   # bind it to this folder
pnpm wrangler auth list                  # every profile and the folders bound to it
just whoami                              # confirm
```

The binding is stored on your machine, not in the repo, so each person picks their own. For a one-off command, add `--profile <name>`. `pnpm wrangler auth deactivate .` removes the binding.

## 3. A project API token

A token is scoped to one account and to only the permissions this app needs, so a leaked token can't touch anything else. It is also the way to deploy from a machine with no browser.

1. Create it at https://dash.cloudflare.com/profile/api-tokens: **Create Token**, start from the **Edit Cloudflare Workers** template, then:
   - **Account resources:** include only the account this app lives in.
   - **Add** the permission **Account · D1 · Edit** (the template doesn't include it; the deploy migrates the database).
   - Using a custom domain? Keep **Zone · Workers Routes · Edit**, limited to that zone.
   - Optionally set an expiry and an IP filter.
2. Copy `.cloudflare.env.example` to `.cloudflare.env` and fill in the token and your account id. The file is git-ignored.
3. Every `just` command loads `.cloudflare.env` (the `set dotenv-filename` line at the top of the `justfile`), so `just whoami`, `just cloud-init` and `just ship` use the token. Plain `pnpm` scripts don't load it: run them through `just`, or `export` the two variables in your shell.

Why a separate `.cloudflare.env` and not `.env`: wrangler also reads `.env` into the Worker's own environment during `wrangler dev`, so a token there would be visible to your app's code. `.cloudflare.env` is read only by `just`.

When `CLOUDFLARE_API_TOKEN` is set it takes priority over `wrangler login` and profiles.

## 4. Deploy from GitHub Actions

`.github/workflows/deploy.yml` runs `pnpm ship` on GitHub when you press **Actions → Deploy → Run workflow**. It never runs on its own.

1. Create a token as in 3.
2. In the repository: **Settings → Secrets and variables → Actions**, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Make sure `wrangler.jsonc` has the real `database_id` committed (`just cloud-init` writes it).
4. Optional: under **Settings → Environments → production**, add yourself as a required reviewer, so each deploy waits for your approval.

## Agents and credentials

Claude Code never handles Cloudflare credentials. `.claude/settings.json` denies reading `.cloudflare.env` and `.dev.vars`, running `wrangler secret`, and every command that changes the live app (`just ship`, `wrangler deploy`, `--remote`). It may run `just whoami`. Signing in, creating tokens and shipping are yours.
