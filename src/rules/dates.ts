// Days as plain YYYY-MM-DD strings. They compare correctly as text and never shift with a time zone.

/** A calendar day, written YYYY-MM-DD. */
export type Day = string

/** Is this a real calendar day written as YYYY-MM-DD? 2026-02-30 is not. */
export function isDay(s: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
	const d = new Date(`${s}T00:00:00Z`)
	return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

/** The day it is at `now` in a time zone such as "America/New_York". */
export function today(now: Date, timeZone = 'UTC'): Day {
	return new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	}).format(now)
}

/** The day `n` days after `day` (or before, when `n` is negative). */
export function addDays(day: Day, n: number): Day {
	const d = new Date(`${day}T00:00:00Z`)
	d.setUTCDate(d.getUTCDate() + n)
	return d.toISOString().slice(0, 10)
}
