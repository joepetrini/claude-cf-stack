// Starts a new feature in the house shape, so every feature is laid out the same way and nothing
// is copied by hand (docs/adr/0012-one-home-for-each-thing.md):
//   just feature notes      (or: pnpm feature notes)
// Writes src/features/notes/{routes,views}.tsx, src/rules/notes.ts and test/notes.test.ts, mounts
// the router at /notes in src/index.tsx and adds Notes to the menu. It passes `pnpm check` as it
// is. Then follow docs/recipes.md "Add a feature" for the table, the reads and the writes.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const name = process.argv[2]
if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
	console.error('Name the feature in lowercase, dashes allowed: just feature notes')
	process.exit(1)
}
const dir = `src/features/${name}`
if (existsSync(dir)) {
	console.error(`${dir} already exists.`)
	process.exit(1)
}
const camel = name.replace(/-(\w)/g, (_, c) => c.toUpperCase())
const Pascal = camel[0].toUpperCase() + camel.slice(1)
const Title = name.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

const files = {
	[`src/rules/${name}.ts`]: `// What the ${Title} feature decides. Pure: plain data in, plain data out (docs/adr/0005).
// Tested in test/${name}.test.ts. Replace the item type with the rows from src/db/schema.ts.

export type ${Pascal}Item = { id: string; title: string; createdAt: string }

export type ${Pascal}Summary = { items: ${Pascal}Item[]; count: number }

/** Everything the ${Title} page shows, newest first. */
export function ${camel}Summary(all: ${Pascal}Item[]): ${Pascal}Summary {
	const items = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
	return { items, count: items.length }
}
`,
	[`test/${name}.test.ts`]: `import { describe, expect, test } from 'vitest'
import { ${camel}Summary } from '../src/rules/${name}'

describe('${camel}Summary', () => {
	test('lists newest first and counts', () => {
		const s = ${camel}Summary([
			{ id: 'a', title: 'Older', createdAt: '2026-12-01T00:00:00Z' },
			{ id: 'b', title: 'Newer', createdAt: '2026-12-02T00:00:00Z' },
		])
		expect(s.items.map((i) => i.title)).toEqual(['Newer', 'Older'])
		expect(s.count).toBe(2)
	})
})
`,
	[`${dir}/views.tsx`]: `import type { ${Pascal}Summary } from '../../rules/${name}'
import { Card, DataTable, PageHeader } from '../../ui/kit'
import { Layout, type Shell } from '../../ui/layout'

export const ${Pascal}Page = (props: { shell: Shell; summary: ${Pascal}Summary }) => (
	<Layout shell={props.shell}>
		<PageHeader title="${Title}" sub={\`\${props.summary.count} so far.\`} />
		<Card>
			<DataTable
				rows={props.summary.items}
				columns={[{ label: 'Title', cell: (i) => i.title }]}
				empty="Nothing here yet."
			/>
		</Card>
	</Layout>
)
`,
	[`${dir}/routes.tsx`]: `import { Hono } from 'hono'
import { type AppEnv, shellFor } from '../../http/context'
import { ${camel}Summary } from '../../rules/${name}'
import { ${Pascal}Page } from './views'

// Mounted at /${name} in src/index.tsx. Each page: read (src/db/reads.ts), ask a rule, render a view.
// Each write: a POST that runs one function from actions.ts through handleWrite (see features/tasks).
export const ${camel} = new Hono<AppEnv>()

${camel}.get('/', (c) =>
	// Swap [] for a read from src/db/reads.ts once the table exists (docs/recipes.md).
	c.html(<${Pascal}Page shell={shellFor(c, '${Title}')} summary={${camel}Summary([])} />),
)
`,
}

const MOUNT = '// new features are mounted above this line (scripts/new-feature.mjs)'
const IMPORT = '// new feature imports above this line (scripts/new-feature.mjs)'
const NAV = '// new menu entries above this line (scripts/new-feature.mjs)'
let index = readFileSync('src/index.tsx', 'utf8')
let layout = readFileSync('src/ui/layout.tsx', 'utf8')
if (!index.includes(MOUNT) || !index.includes(IMPORT) || !layout.includes(NAV)) {
	console.error(
		'The markers in src/index.tsx or src/ui/layout.tsx are gone; mount the router by hand.',
	)
	process.exit(1)
}
index = index
	.replace(IMPORT, `import { ${camel} } from './features/${name}/routes'\n${IMPORT}`)
	.replace(MOUNT, `app.route('/${name}', ${camel})\n${MOUNT}`)
layout = layout.replace(NAV, `{ href: '/${name}', label: '${Title}' },\n\t${NAV}`)

mkdirSync(dir, { recursive: true })
for (const [path, text] of Object.entries(files)) writeFileSync(path, text)
writeFileSync('src/index.tsx', index)
writeFileSync('src/ui/layout.tsx', layout)
// Sort the new imports and format, so the files pass the gate as they are.
execFileSync(
	'pnpm',
	[
		'exec',
		'biome',
		'check',
		'--write',
		...Object.keys(files),
		'src/index.tsx',
		'src/ui/layout.tsx',
	],
	{ stdio: 'ignore' },
)
console.log(
	[
		`Made ${Object.keys(files).join(', ')}; mounted /${name} and added it to the menu.`,
		'Next (docs/recipes.md, "Add a feature"): the table in src/db/schema.ts, then pnpm db:generate',
		'and just reset, a read in src/db/reads.ts, writes in actions.ts, then just check.',
	].join('\n'),
)
