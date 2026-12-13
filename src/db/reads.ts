import { desc } from 'drizzle-orm'
import type { Task } from '../rules/tasks'
import type { DB } from './client'
import { tasks } from './schema'

// The read path for pages. A route calls one of these and hands the plain rows to a rule; it never
// queries the database itself (docs/adr/0005-one-job-per-layer.md). Add a function here when a page
// needs data it can't get from an existing one.

/** Every task, newest first. Small apps can load a whole table and let the rules decide. */
export const loadTasks = (db: DB): Promise<Task[]> =>
	db.select().from(tasks).orderBy(desc(tasks.createdAt))
