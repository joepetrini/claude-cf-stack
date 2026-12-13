import type { Task } from '../src/rules/tasks'

// Builders for test data. Each test says only what matters to it; the rest is a sensible default.

/** A fixed "now" so tests never depend on the clock: noon UTC on Monday 14 December 2026. */
export const NOW = new Date('2026-12-14T12:00:00Z')
export const TODAY = '2026-12-14'

let n = 0
export function task(over: Partial<Task> = {}): Task {
	n += 1
	return {
		id: `t${n}`,
		title: `Task ${n}`,
		due: null,
		doneAt: null,
		createdAt: `2026-12-01T00:00:${String(n % 60).padStart(2, '0')}Z`,
		...over,
	}
}
