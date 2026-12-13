// Makes this copy your app on your Cloudflare account, once (docs/deploy.md):
//   pnpm cloud:init my-app
// 1. Renames the Worker and its database to `my-app` in wrangler.jsonc and package.json.
// 2. Creates the D1 database on your account and writes its id into wrangler.jsonc.
// Needs `pnpm wrangler login` first. Safe to run again: it never creates a second database.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const PLACEHOLDER = '00000000-0000-0000-0000-000000000000'
const name = process.argv[2]
if (!name || !/^[a-z0-9][a-z0-9-]{0,62}$/.test(name)) {
	console.error('Give the app a name: lowercase letters, digits and dashes. pnpm cloud:init my-app')
	process.exit(1)
}

let config = readFileSync('wrangler.jsonc', 'utf8')
config = config
	.replace(/^\t"name": "[^"]*"/m, `\t"name": "${name}"`)
	.replace(/"database_name": "[^"]*"/, `"database_name": "${name}"`)

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
pkg.name = name
writeFileSync('package.json', `${JSON.stringify(pkg, null, '\t')}\n`)

if (!config.includes(PLACEHOLDER)) {
	writeFileSync('wrangler.jsonc', config)
	console.log(`Renamed to ${name}. The database id is already set, so no database was created.`)
	process.exit(0)
}

console.log(`Creating the D1 database "${name}" on your Cloudflare account…`)
let output
try {
	output = execFileSync('pnpm', ['exec', 'wrangler', 'd1', 'create', name], {
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'inherit'],
	})
} catch {
	console.error('wrangler could not create it. Are you signed in? Run: pnpm wrangler login')
	process.exit(1)
}
const id = output.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/)?.[0]
if (!id) {
	console.error(`Created, but no id was found in wrangler's answer:\n${output}`)
	console.error('Copy the database_id from it into wrangler.jsonc by hand.')
	process.exit(1)
}
writeFileSync('wrangler.jsonc', config.replace(PLACEHOLDER, id))
console.log(`Done: ${name} has database ${id}. Next: just ship (or pnpm ship).`)
