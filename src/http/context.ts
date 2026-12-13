import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { type DB, getDb } from '../db/client'
import { today } from '../rules/dates'
import type { Shell } from '../ui/layout'

/**
 * What every handler can reach: the Worker's bindings (`c.env`) and the request's values (`c.var`).
 * `MCP_KEY` is a secret, so it may be missing (then the agent endpoint is off, src/features/mcp).
 */
export type AppEnv = { Bindings: Env & { MCP_KEY?: string }; Variables: { db: DB } }
export type Ctx = Context<AppEnv>

/** Puts a database handle on every request as `c.var.db`. */
export const withDb = createMiddleware<AppEnv>(async (c, next) => {
	c.set('db', getDb(c.env.DB))
	await next()
})

/** Today in the app's time zone (`TIME_ZONE` in wrangler.jsonc). */
export const todayFor = (c: Ctx, now = new Date()) => today(now, c.env.TIME_ZONE)

/** What the page layout needs from the request: the app's name and where we are. */
export const shellFor = (c: Ctx, title: string): Shell => ({
	app: c.env.APP_NAME,
	title,
	path: c.req.path,
	error: c.req.query('error'),
})
