import { eq, inArray } from 'drizzle-orm'
import { type DB, newId } from '../../db/client'
import { tasks } from '../../db/schema'
import { Refused } from '../../http/write'
import type { TaskInput } from './form'

// Every write the Tasks feature makes. Routes call these; nothing else writes to the tasks table.

export async function addTask(db: DB, input: TaskInput) {
	await db.insert(tasks).values({ id: newId(), title: input.title, due: input.due })
}

async function findTask(db: DB, id: string) {
	const [task] = await db.select().from(tasks).where(eq(tasks.id, id))
	if (!task) throw new Refused('That task no longer exists.')
	return task
}

/** Marks a task done or open. Saying the same twice changes nothing, so a retry is safe. */
export async function setTaskDone(db: DB, id: string, done: boolean, now = new Date()) {
	const task = await findTask(db, id)
	if (Boolean(task.doneAt) === done) return
	await db
		.update(tasks)
		.set({ doneAt: done ? now.toISOString() : null })
		.where(eq(tasks.id, id))
}

/** Marks an open task done, or a done task open again (the button on the page). */
export async function toggleTask(db: DB, id: string, now = new Date()) {
	const task = await findTask(db, id)
	await setTaskDone(db, id, !task.doneAt, now)
}

export async function removeTask(db: DB, id: string) {
	await db.delete(tasks).where(eq(tasks.id, id))
}

/** Removes the tasks a rule picked (`staleDone`), for the nightly job. Returns how many. */
export async function removeTasks(db: DB, ids: string[]) {
	if (ids.length) await db.delete(tasks).where(inArray(tasks.id, ids))
	return ids.length
}
