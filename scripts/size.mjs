// The size gate (docs/adr/0007-a-400-line-file-limit.md). Code gets hard to change, for people
// and for agents, when one file does several jobs. This prints the size of the code and fails
// when a file gets too long.
//   node scripts/size.mjs          check, and print the total with the change since the last commit
import { execSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** A code file longer than this is doing more than one job: split it. */
const LIMIT = 400

// Files allowed over the limit while they are being split, each with a ceiling it may not pass.
// It can only shrink: delete the line once the file is under the limit. Never raise a number.
/** @type {Record<string, number>} */
const OVER = {}

// The whole data model is one file on purpose (docs/adr/0004-drizzle-and-append-only-migrations.md),
// and it is declarations, not logic. It grows by a table at a time and is never split.
const EXEMPT = new Set(['src/db/schema.ts'])

const walk = (dir) =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name)
		return statSync(path).isDirectory() ? walk(path) : /\.tsx?$/.test(name) ? [path] : []
	})
const lines = (text) => text.split('\n').length - 1

const sizes = (root) => walk(root).map((path) => ({ path, n: lines(readFileSync(path, 'utf8')) }))
const total = (list) => list.reduce((sum, f) => sum + f.n, 0)

/** The same count at the last commit, or null outside a git checkout. */
function committed(root) {
	try {
		const files = execSync(`git ls-tree -r --name-only HEAD ${root}`, {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
		})
			.split('\n')
			.filter((f) => /\.tsx?$/.test(f))
		return files.reduce(
			(sum, f) =>
				sum +
				lines(
					execSync(`git show HEAD:${f}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }),
				),
			0,
		)
	} catch {
		return null
	}
}

const src = sizes('src')
const test = sizes('test')
const problems = []
for (const f of src) {
	if (EXEMPT.has(f.path)) continue
	const ceiling = OVER[f.path]
	if (ceiling === undefined && f.n > LIMIT) {
		problems.push(`${f.path} is ${f.n} lines. The limit is ${LIMIT}: split it.`)
	} else if (ceiling !== undefined && f.n > ceiling) {
		problems.push(
			`${f.path} grew to ${f.n} lines. It was already over the limit at ${ceiling} and may only shrink.`,
		)
	}
}
for (const path of Object.keys(OVER)) {
	const f = src.find((x) => x.path === path)
	if (!f)
		problems.push(`${path} is listed in scripts/size.mjs but no longer exists. Remove the line.`)
	else if (f.n <= LIMIT)
		problems.push(
			`${path} is now ${f.n} lines, under the limit. Remove its line from scripts/size.mjs.`,
		)
}

const was = committed('src')
const now = total(src)
const change =
	was === null ? '' : ` (${now - was >= 0 ? '+' : ''}${now - was} since the last commit)`
console.log(
	`Size: ${now} lines of source${change}, ${total(test)} of tests, in ${src.length} files.`,
)
if (problems.length) {
	console.error(problems.map((p) => `  ✗ ${p}`).join('\n'))
	process.exit(1)
}
