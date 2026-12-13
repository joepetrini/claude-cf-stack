import { Hono } from 'hono'
import { getDb } from './db/client'
import { loadTasks } from './db/reads'
import { home } from './features/home/routes'
import { mcp } from './features/mcp/routes'
import { removeTasks } from './features/tasks/actions'
import { tasks } from './features/tasks/routes'
// new feature imports above this line (scripts/new-feature.mjs)
import { type AppEnv, shellFor, withDb } from './http/context'
import { KEEP_DONE_DAYS, staleDone } from './rules/tasks'
import { Card, Empty, PageHeader } from './ui/kit'
import { Layout } from './ui/layout'

// The whole app on one screen: middleware, every feature's address, the error pages and the timed
// job. `pnpm map` prints every address with the file and line that handles it.

const app = new Hono<AppEnv>()

app.use(withDb)

app.route('/', home)
app.route('/tasks', tasks)
app.route('/mcp', mcp)
// new features are mounted above this line (scripts/new-feature.mjs)

app.notFound((c) =>
	c.html(
		<Layout shell={shellFor(c, 'Not found')}>
			<PageHeader title="Not found" />
			<Card>
				<Empty>
					There is nothing at this address. <a href="/">Go home</a>.
				</Empty>
			</Card>
		</Layout>,
		404,
	),
)

// A bug, not a refusal (those are shown by handleWrite). Logged for `wrangler tail` and the
// dashboard's logs; the person sees a plain apology.
app.onError((err, c) => {
	console.error(err)
	return c.html(
		<Layout shell={shellFor(c, 'Something went wrong')}>
			<PageHeader title="Something went wrong" />
			<Card>
				<Empty>That didn't work, and it isn't something you did. Try again in a moment.</Empty>
			</Card>
		</Layout>,
		500,
	)
})

export default {
	fetch: app.fetch,
	/** The cron in wrangler.jsonc: each night, clear away tasks finished long ago. */
	async scheduled(_controller, env) {
		const db = getDb(env.DB)
		const removed = await removeTasks(db, staleDone(await loadTasks(db), new Date()))
		console.log(`Nightly: removed ${removed} tasks finished ${KEEP_DONE_DAYS}+ days ago.`)
	},
} satisfies ExportedHandler<Env>
