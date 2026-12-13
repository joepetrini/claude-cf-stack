import { z } from 'zod'
import { isDay } from '../../rules/dates'

/** The add-a-task form. `readForm` (http/write.ts) checks a post against it. */
export const taskForm = z.object({
	title: z
		.string()
		.trim()
		.min(1, 'Give the task a title.')
		.max(200, 'Keep the title under 200 characters.'),
	due: z
		.string()
		.trim()
		.optional()
		.transform((s) => s || null)
		.refine((s) => s === null || isDay(s), 'Pick a real date, or leave it empty.'),
})

export type TaskInput = z.output<typeof taskForm>
