import { addDays, type Day } from './dates'

// What the sample app decides about tasks. Pure: plain data in, plain data out, so every line here
// is tested in test/tasks.test.ts and no page has to work any of it out.

export type Task = {
	id: string
	title: string
	due: Day | null
	doneAt: string | null
	createdAt: string
}

export type TaskState = 'overdue' | 'today' | 'upcoming' | 'someday' | 'done'

/** Tasks finished this many days ago or more are removed by the nightly job. */
export const KEEP_DONE_DAYS = 30

/** Where a task stands on a given day. */
export function stateOf(task: Task, today: Day): TaskState {
	if (task.doneAt) return 'done'
	if (!task.due) return 'someday'
	if (task.due < today) return 'overdue'
	if (task.due === today) return 'today'
	return 'upcoming'
}

const RANK: Record<TaskState, number> = { overdue: 0, today: 1, upcoming: 2, someday: 3, done: 4 }

/** Most urgent first: overdue, due today, upcoming by date, then undated in the order added. */
export function byUrgency(today: Day) {
	return (a: Task, b: Task) =>
		RANK[stateOf(a, today)] - RANK[stateOf(b, today)] ||
		(a.due ?? '').localeCompare(b.due ?? '') ||
		a.createdAt.localeCompare(b.createdAt)
}

export type Board = {
	open: Task[]
	/** Finished in the last seven days, most recent first. */
	done: Task[]
	counts: { open: number; overdue: number; dueToday: number; doneThisWeek: number }
}

/** Everything the Tasks page and the home page show. */
export function taskBoard(all: Task[], today: Day, now: Date): Board {
	const weekAgo = new Date(now.getTime() - 7 * 86_400_000).toISOString()
	const open = all.filter((t) => !t.doneAt).sort(byUrgency(today))
	const done = all
		.filter((t) => t.doneAt && t.doneAt >= weekAgo)
		.sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))
	return {
		open,
		done,
		counts: {
			open: open.length,
			overdue: open.filter((t) => stateOf(t, today) === 'overdue').length,
			dueToday: open.filter((t) => stateOf(t, today) === 'today').length,
			doneThisWeek: done.length,
		},
	}
}

/** The ids of tasks finished `KEEP_DONE_DAYS` or more days ago, for the nightly job to remove. */
export function staleDone(all: Task[], now: Date): string[] {
	const cutoff = addDays(now.toISOString().slice(0, 10), -KEEP_DONE_DAYS)
	return all.filter((t) => t.doneAt && t.doneAt.slice(0, 10) <= cutoff).map((t) => t.id)
}
