import { createMcpHandler } from '@modelcontextprotocol/server'
import { Hono } from 'hono'
import { type AppEnv, todayFor } from '../../http/context'
import { sameSecret } from '../../http/secret'
import { buildServer } from './server'

// Mounted at /mcp in src/index.tsx: where an AI agent connects (MCP over HTTP). Off until the
// MCP_KEY secret is set; then a client must send `Authorization: Bearer <MCP_KEY>`.
// Connecting a client: docs/agents.md.
export const mcp = new Hono<AppEnv>()

mcp.all('/', async (c) => {
	const key = c.env.MCP_KEY
	if (!key) return c.notFound()
	if (!(await sameSecret(c.req.header('Authorization') ?? '', `Bearer ${key}`))) {
		return c.json({ error: 'A valid MCP key is required.' }, 401)
	}
	const now = new Date()
	const ctx = { db: c.var.db, now, today: todayFor(c, now) }
	// One request, one fresh server: nothing is kept between calls.
	return createMcpHandler(() => buildServer(ctx), { responseMode: 'json' }).fetch(c.req.raw)
})
