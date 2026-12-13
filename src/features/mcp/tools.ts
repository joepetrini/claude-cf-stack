import { z } from 'zod'
import { loadTasks } from '../../db/reads'
import type { AppEnv } from '../../http/context'
import { check } from '../../http/write'
import type { Day } from '../../rules/dates'
import { stateOf, type Task, taskBoard } from '../../rules/tasks'
import { addTask, setTaskDone } from '../tasks/actions'
import { taskForm } from '../tasks/form'

// What an AI agent can do in the app, over MCP (docs/adr/0017-an-agent-layer-over-mcp.md).
// A tool is a thin adapter, like a route: it reads, asks the same rule a page asks, or runs the
// same action a button runs. So the agent and the pages can never disagree about what is true.

export type ToolCtx = { db: AppEnv['Variables']['db']; now: Date; today: Day }

export type Tool = {
	name: string
	title: string
	/** What the agent reads to decide when to call it: say what it does and when not to. */
	description: string
	kind: 'read' | 'write'
	input: z.ZodObject
	run: (ctx: ToolCtx, args: Record<string, unknown>) => Promise<unknown>
}

/** A task as an agent sees it: the fields, plus where it stands today. */
const view = (t: Task, today: Day) => ({
	id: t.id,
	title: t.title,
	due: t.due,
	state: stateOf(t, today),
})

const board = async (ctx: ToolCtx) => {
	const b = taskBoard(await loadTasks(ctx.db), ctx.today, ctx.now)
	return {
		today: ctx.today,
		counts: b.counts,
		open: b.open.map((t) => view(t, ctx.today)),
		doneThisWeek: b.done.map((t) => view(t, ctx.today)),
	}
}

export const TOOLS: Tool[] = [
	{
		name: 'list_tasks',
		title: 'List tasks',
		description:
			'Every open task, most urgent first (overdue, due today, upcoming, no date), with the counts the Tasks page shows and the tasks finished in the last seven days. Each task has an id to use with set_task_done.',
		kind: 'read',
		input: z.object({}),
		run: (ctx) => board(ctx),
	},
	{
		name: 'add_task',
		title: 'Add a task',
		description:
			'Adds one task, at once. Call it only when the person asked for that task. Returns the board afterwards.',
		kind: 'write',
		input: z.object({
			title: z.string().describe('What needs doing, in a few words.'),
			due: z
				.string()
				.optional()
				.describe('The day it is due, as YYYY-MM-DD. Leave out for no date.'),
		}),
		run: async (ctx, args) => {
			// The same check the page's form gets, so both refuse the same things in the same words.
			await addTask(
				ctx.db,
				check(taskForm, { title: String(args.title ?? ''), due: String(args.due ?? '') }),
			)
			return board(ctx)
		},
	},
	{
		name: 'set_task_done',
		title: 'Mark a task done or open',
		description:
			'Marks the task with this id done (done: true) or open again (done: false). Safe to repeat. Returns the board afterwards.',
		kind: 'write',
		input: z.object({
			id: z.string().describe('The task id from list_tasks.'),
			done: z.boolean(),
		}),
		run: async (ctx, args) => {
			await setTaskDone(ctx.db, String(args.id), args.done === true, ctx.now)
			return board(ctx)
		},
	},
]
