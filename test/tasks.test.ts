import { describe, expect, test } from 'vitest'
import { addDays, isDay, today } from '../src/rules/dates'
import { KEEP_DONE_DAYS, staleDone, stateOf, taskBoard } from '../src/rules/tasks'
import { NOW, TODAY, task } from './fixtures'

// Rules are tested as tables: one row per case. When a rule changes, add a row.

describe('stateOf', () => {
	test.each([
		['no date', { due: null }, 'someday'],
		['due yesterday', { due: '2026-12-13' }, 'overdue'],
		['due today', { due: TODAY }, 'today'],
		['due tomorrow', { due: '2026-12-15' }, 'upcoming'],
		['done, even if late', { due: '2026-12-01', doneAt: '2026-12-02T09:00:00Z' }, 'done'],
	] as const)('%s', (_name, over, expected) => {
		expect(stateOf(task(over), TODAY)).toBe(expected)
	})
})

describe('taskBoard', () => {
	test('orders open tasks overdue, today, upcoming by date, then undated', () => {
		const later = task({ title: 'later', due: '2026-12-20' })
		const undated = task({ title: 'undated' })
		const late = task({ title: 'late', due: '2026-12-10' })
		const now = task({ title: 'now', due: TODAY })
		const soon = task({ title: 'soon', due: '2026-12-16' })
		const board = taskBoard([later, undated, late, now, soon], TODAY, NOW)
		expect(board.open.map((t) => t.title)).toEqual(['late', 'now', 'soon', 'later', 'undated'])
	})

	test('counts, and keeps only the last week of finished tasks', () => {
		const board = taskBoard(
			[
				task({ due: '2026-12-01' }),
				task({ due: TODAY }),
				task({ doneAt: '2026-12-13T08:00:00Z' }),
				task({ doneAt: '2026-11-20T08:00:00Z' }),
			],
			TODAY,
			NOW,
		)
		expect(board.counts).toEqual({ open: 2, overdue: 1, dueToday: 1, doneThisWeek: 1 })
		expect(board.done).toHaveLength(1)
	})
})

describe('staleDone', () => {
	test(`picks tasks finished ${KEEP_DONE_DAYS} or more days ago, never open ones`, () => {
		const old = task({ doneAt: `${addDays(TODAY, -KEEP_DONE_DAYS)}T10:00:00Z` })
		const recent = task({ doneAt: `${addDays(TODAY, -KEEP_DONE_DAYS + 1)}T10:00:00Z` })
		const open = task({ due: '2020-01-01' })
		expect(staleDone([old, recent, open], NOW)).toEqual([old.id])
	})
})

describe('dates', () => {
	test.each([
		['2026-12-14', true],
		['2026-02-29', false],
		['2028-02-29', true],
		['2026-1-5', false],
		['', false],
	])('isDay(%j) is %s', (s, expected) => {
		expect(isDay(s)).toBe(expected)
	})

	test('today follows the time zone, not UTC', () => {
		const lateEvening = new Date('2026-12-15T03:00:00Z')
		expect(today(lateEvening, 'UTC')).toBe('2026-12-15')
		expect(today(lateEvening, 'America/New_York')).toBe('2026-12-14')
	})

	test('addDays crosses months and years', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
		expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
	})
})
