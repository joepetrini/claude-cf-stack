import { Hono } from 'hono'
import { loadTasks } from '../../db/reads'
import { type AppEnv, shellFor, todayFor } from '../../http/context'
import { taskBoard } from '../../rules/tasks'
import { HomePage } from './views'

// Mounted at / in src/index.tsx.
export const home = new Hono<AppEnv>()

home.get('/', async (c) => {
	const now = new Date()
	const today = todayFor(c, now)
	const board = taskBoard(await loadTasks(c.var.db), today, now)
	return c.html(<HomePage shell={shellFor(c, 'Home')} board={board} today={today} />)
})
