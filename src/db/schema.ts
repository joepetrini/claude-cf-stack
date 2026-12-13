import { sql } from 'drizzle-orm'
import { sqliteTable, text } from 'drizzle-orm/sqlite-core'

// The whole data model, in one file (docs/adr/0004-drizzle-and-append-only-migrations.md).
// To change it: edit this file, run `pnpm db:generate`, then `pnpm db:reset`.

export const tasks = sqliteTable('tasks', {
	id: text('id').primaryKey(),
	title: text('title').notNull(),
	/** The day it is due, as YYYY-MM-DD, or null when it has no date. */
	due: text('due'),
	/** When it was finished, as an ISO time, or null while it is open. */
	doneAt: text('done_at'),
	createdAt: text('created_at').notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
})
