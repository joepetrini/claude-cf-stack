// The map: every address the app answers, the file and line that handles it, and the actions and
// rules it calls. Printed on request and never stored, so it can't go out of date.
//   pnpm map          every feature
//   pnpm map tasks    one feature
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const only = process.argv[2]
const index = readFileSync('src/index.tsx', 'utf8')
// app.route('/tasks', tasks): the prefix each router is mounted at.
const mounts = new Map(
	[...index.matchAll(/app\.route\('([^']*)', (\w+)\)/g)].map((m) => [m[2], m[1]]),
)

const out = ['# Map', '']
for (const feature of readdirSync('src/features').sort()) {
	if (only && feature !== only) continue
	const path = join('src/features', feature, 'routes.tsx')
	let text
	try {
		text = readFileSync(path, 'utf8')
	} catch {
		continue
	}
	const names = (from) =>
		[...text.matchAll(/import \{([^}]*)\} from '([^']+)'/g)]
			.filter((m) => from.test(m[2]))
			.flatMap((m) => m[1].split(',').map((n) => n.replace(/\btype\b/, '').trim()))
			.filter(Boolean)
	const called = [...names(/actions$/), ...names(/\/rules\//)]
	const routes = [...text.matchAll(/^(\w+)\.(get|post|put|delete|all)\(\s*'([^']*)'/gm)]
	out.push(`## ${feature}`, '', '| | Address | Handled at | Calls |', '|---|---|---|---|')
	routes.forEach((m, i) => {
		const body = text.slice(m.index, routes[i + 1]?.index ?? text.length)
		const prefix = mounts.get(m[1]) ?? '?'
		const address =
			`${prefix === '/' ? '' : prefix}${m[3] === '/' && prefix !== '/' ? '' : m[3]}` || '/'
		const line = text.slice(0, m.index).split('\n').length
		const uses = called.filter((n) => new RegExp(`\\b${n}\\b`).test(body)).map((n) => `\`${n}\``)
		out.push(
			`| ${m[2].toUpperCase()} | \`${address}\` | \`${path}:${line}\` | ${uses.join(', ')} |`,
		)
	})
	out.push('')
}
console.log(out.join('\n'))
