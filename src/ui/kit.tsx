import type { Child } from 'hono/jsx'

// The UI kit (docs/adr/0008-one-ui-kit.md). Pages are built from these and never hand-write the
// markup for a card, a table, a form or a banner. When a page needs a new shape, add it here first,
// with the CSS for it in public/css/app.css, then use it.

export type Tone = 'neutral' | 'good' | 'warn' | 'bad'

/** The title of a page, a line under it, and the page's own buttons on the right. */
export const PageHeader = (props: { title: string; sub?: Child; actions?: Child }) => (
	<div class="page-head">
		<div>
			<h1>{props.title}</h1>
			{props.sub && <p class="sub">{props.sub}</p>}
		</div>
		{props.actions && <div class="actions">{props.actions}</div>}
	</div>
)

/** A box with an optional title. */
export const Card = (props: { title?: string; id?: string; children: Child }) => (
	<section class="card" id={props.id}>
		{props.title && <h2>{props.title}</h2>}
		{props.children}
	</section>
)

/** A row of big numbers with a label under each. */
export const Stats = (props: {
	items: { label: string; value: number | string; tone?: Tone }[]
}) => (
	<div class="stats">
		{props.items.map((s) => (
			<div class={`stat ${s.tone ?? 'neutral'}`}>
				<b>{s.value}</b>
				<span>{s.label}</span>
			</div>
		))}
	</div>
)

/** A message across the page: an error, a warning or a note. */
export const Banner = (props: { tone: 'error' | 'note'; children: Child }) => (
	<div class={`banner ${props.tone}`} role={props.tone === 'error' ? 'alert' : 'status'}>
		{props.children}
	</div>
)

/** A small coloured label, such as "Overdue". */
export const Chip = (props: { tone?: Tone; children: Child }) => (
	<span class={`chip ${props.tone ?? 'neutral'}`}>{props.children}</span>
)

/** What a list says when it has nothing in it. */
export const Empty = (props: { children: Child }) => <p class="empty">{props.children}</p>

export type Column<T> = { label: string; cell: (row: T) => Child; class?: string }

/** The one table. Every list of records is a DataTable, so they all look and behave the same. */
export function DataTable<T>(props: {
	rows: T[]
	columns: Column<T>[]
	empty: string
	rowClass?: (row: T) => string
}) {
	if (!props.rows.length) return <Empty>{props.empty}</Empty>
	return (
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						{props.columns.map((c) => (
							<th class={c.class}>{c.label}</th>
						))}
					</tr>
				</thead>
				<tbody>
					{props.rows.map((r) => (
						<tr class={props.rowClass?.(r)}>
							{props.columns.map((c) => (
								<td class={c.class}>{c.cell(r)}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}

/**
 * A form that works with and without JavaScript. With htmx it posts in the background and swaps
 * the answer into `target` (the region the change affects, see http/write.ts); without it, it is
 * a plain POST and the server redirects back.
 */
export const Form = (props: {
	action: string
	target: string
	class?: string
	children: Child
}) => (
	<form
		method="post"
		action={props.action}
		hx-post={props.action}
		hx-target={props.target}
		hx-swap="outerHTML"
		class={props.class}
	>
		{props.children}
	</form>
)

/** A labelled input with its error under it. Keeps what was typed when the form comes back. */
export const Field = (props: {
	label: string
	name: string
	type?: 'text' | 'date' | 'email' | 'number'
	value?: string
	error?: string
	placeholder?: string
	required?: boolean
}) => (
	<label class={`field${props.error ? ' has-error' : ''}`}>
		<span>{props.label}</span>
		<input
			name={props.name}
			type={props.type ?? 'text'}
			value={props.value ?? ''}
			placeholder={props.placeholder}
			required={props.required}
			aria-invalid={props.error ? 'true' : undefined}
		/>
		{props.error && <small class="error">{props.error}</small>}
	</label>
)

/** A button. `primary` for the main thing on a page, `quiet` for the rest, `danger` to remove. */
export const Button = (props: {
	tone?: 'primary' | 'quiet' | 'danger'
	type?: 'submit' | 'button'
	label?: string
	children: Child
}) => (
	<button
		type={props.type ?? 'submit'}
		class={`btn ${props.tone ?? 'primary'}`}
		aria-label={props.label}
	>
		{props.children}
	</button>
)

/** A one-button form: mark done, remove. Posts to `action` and swaps the answer into `target`. */
export const ActionButton = (props: {
	action: string
	target: string
	tone?: 'primary' | 'quiet' | 'danger'
	label?: string
	children: Child
}) => (
	<Form action={props.action} target={props.target} class="inline">
		<Button tone={props.tone ?? 'quiet'} label={props.label}>
			{props.children}
		</Button>
	</Form>
)

/** A link styled as a button, for going somewhere rather than changing something. */
export const LinkButton = (props: { href: string; children: Child }) => (
	<a class="btn quiet" href={props.href}>
		{props.children}
	</a>
)
