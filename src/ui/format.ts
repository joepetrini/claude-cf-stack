import { addDays, type Day } from '../rules/dates'

// How values are written on screen. One place, so every page says a date the same way.

/** "Today", "Tomorrow", "Yesterday", or "Mon, Dec 14". */
export function dayLabel(day: Day, today: Day): string {
	if (day === today) return 'Today'
	if (day === addDays(today, 1)) return 'Tomorrow'
	if (day === addDays(today, -1)) return 'Yesterday'
	return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC',
	})
}

/** "Sunday, December 13". */
export const longDay = (day: Day): string =>
	new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		timeZone: 'UTC',
	})

/** "1 task", "3 tasks". */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
