import { Hono } from 'hono'
import { loadTasks } from '../../db/reads'
import { type AppEnv, type Ctx, shellFor, todayFor } from '../../http/context'
import { handleWrite, type Problem, readForm } from '../../http/write'
import { taskBoard } from '../../rules/tasks'
import { addTask, removeTask, toggleTask } from './actions'
import { taskForm } from './form'
import { TasksPage, TasksRegion } from './views'

// Mounted at /tasks in src/index.tsx. Each handler reads, asks a rule, and hands the answer to a
// view; each POST runs one action through handleWrite.
export const tasks = new Hono<AppEnv>()

/** The board as it is now. Every write answers with it, re-rendered. */
async function board(c: Ctx) {
	const now = new Date()
	const today = todayFor(c, now)
	return { board: taskBoard(await loadTasks(c.var.db), today, now), today }
}

const region = async (c: Ctx, problem?: Problem) => (
	<TasksRegion {...(await board(c))} problem={problem} />
)

tasks.get('/', async (c) =>
	c.html(<TasksPage shell={shellFor(c, 'Tasks')} {...(await board(c))} />),
)

tasks.post('/', (c) =>
	handleWrite(c, {
		run: async () => addTask(c.var.db, await readForm(c, taskForm)),
		back: '/tasks',
		region: (problem) => region(c, problem),
	}),
)

tasks.post('/:id/toggle', (c) =>
	handleWrite(c, {
		run: () => toggleTask(c.var.db, c.req.param('id')),
		back: '/tasks',
		region: (problem) => region(c, problem),
	}),
)

tasks.post('/:id/remove', (c) =>
	handleWrite(c, {
		run: () => removeTask(c.var.db, c.req.param('id')),
		back: '/tasks',
		region: (problem) => region(c, problem),
	}),
)
