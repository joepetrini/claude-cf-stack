import type { z } from 'zod'
import type { Ctx } from './context'

/** Thrown by an action when it can't do what was asked. The message is shown to the person. */
export class Refused extends Error {}

/** Thrown when a form doesn't pass its Zod schema: one message per field, and what was typed. */
export class Invalid extends Refused {
	constructor(
		readonly fields: Record<string, string>,
		readonly values: Record<string, string>,
	) {
		super(Object.values(fields)[0] ?? 'Check the form and try again.')
	}
}

/** Anything `c.html` can send: a rendered component or a string of HTML. */
type Html = Parameters<Ctx['html']>[0]

/** What went wrong with a write, for the page to show beside the form. */
export type Problem = {
	message: string
	fields?: Record<string, string>
	values?: Record<string, string>
}

/** `values` checked against `schema`. Throws `Invalid` with a message per field. */
export function check<S extends z.ZodType>(schema: S, values: Record<string, string>): z.output<S> {
	const parsed = schema.safeParse(values)
	if (parsed.success) return parsed.data
	const fields: Record<string, string> = {}
	for (const issue of parsed.error.issues) {
		const key = String(issue.path[0] ?? 'form')
		fields[key] ??= issue.message
	}
	throw new Invalid(fields, values)
}

/** The posted form, checked against `schema`. The same check an agent's tool call gets. */
export async function readForm<S extends z.ZodType>(c: Ctx, schema: S): Promise<z.output<S>> {
	const body = await c.req.parseBody()
	const values = Object.fromEntries(
		Object.entries(body).map(([k, v]) => [k, typeof v === 'string' ? v : '']),
	)
	return check(schema, values)
}

/**
 * The one way a POST finishes (docs/adr/0003-server-rendered-html-with-htmx.md). Runs the action,
 * then answers:
 * - an htmx request gets `region` re-rendered, so every count and list in it stays right;
 * - a plain form post (no JavaScript) is sent back to `back`.
 * A `Refused` (or `Invalid`) is shown in the region, or as `?error=` on the way back. Anything else
 * is a bug: it is thrown, logged and shown as the error page.
 */
export async function handleWrite(
	c: Ctx,
	opts: {
		run: () => Promise<unknown>
		back: string
		region: (problem?: Problem) => Promise<Html>
	},
) {
	let problem: Problem | undefined
	try {
		await opts.run()
	} catch (e) {
		if (e instanceof Invalid) problem = { message: e.message, fields: e.fields, values: e.values }
		else if (e instanceof Refused) problem = { message: e.message }
		else throw e
	}
	if (c.req.header('HX-Request')) return c.html(await opts.region(problem))
	const to = problem ? `${opts.back}?error=${encodeURIComponent(problem.message)}` : opts.back
	return c.redirect(to, 303)
}
