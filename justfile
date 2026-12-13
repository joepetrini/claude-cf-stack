# Every task in this repo, one word each. `just` on its own lists them.
# Each wraps a pnpm script, so `pnpm <script>` works the same if you don't have just.

# A project API token, if you use one, is read from .cloudflare.env (docs/cloudflare-auth.md).
# The file is optional and git-ignored; without it wrangler uses `wrangler login`.
set dotenv-load
set dotenv-filename := ".cloudflare.env"

[private]
default:
    @just --list

# First run on a fresh clone: install, build the local database with sample data, run the gate
setup:
    pnpm install
    pnpm db:reset
    pnpm check
    @echo "Ready. Start the app with: just dev"

# The app at http://localhost:8787, reloading as you save
dev:
    pnpm dev

# The same, plus /__scheduled to fire the cron job by hand
dev-cron:
    pnpm wrangler dev --test-scheduled

# The whole gate: types for the bindings, Biome, tsc, Vitest, the size limit
check:
    pnpm check

# Format and apply safe lint fixes
fix:
    pnpm fix

# Rule tests only, re-running as you save
watch:
    pnpm vitest

# Every address the app answers and the file that handles it (just map tasks for one feature)
map feature="":
    pnpm map {{feature}}

# Line count, and the change since the last commit
size:
    pnpm size

# Start a new feature in the house shape: just feature notes
feature name:
    pnpm feature {{name}}

# After editing src/db/schema.ts: write the next migration
migration:
    pnpm db:generate

# Wipe the local database, run every migration, load db/seed.sql
reset:
    pnpm db:reset

# Run SQL against the local database: just sql "select * from tasks"
sql query:
    pnpm wrangler d1 execute DB --local --command "{{query}}"

# Sign in to Cloudflare in the browser (other ways: docs/cloudflare-auth.md)
login:
    pnpm wrangler login

# Which Cloudflare user and account wrangler is using
whoami:
    pnpm wrangler whoami

# Once per app: rename it and create its database on your Cloudflare account
cloud-init name:
    pnpm cloud:init {{name}}

# Check, migrate the live database, deploy. Yours to run, not an agent's (CLAUDE.md)
ship:
    pnpm ship

# Live logs from the deployed Worker
tail:
    pnpm wrangler tail

# Put back the previous deploy
rollback:
    pnpm wrangler rollback
