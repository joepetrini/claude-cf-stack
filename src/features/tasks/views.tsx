import type { Problem } from '../../http/write'
import type { Day } from '../../rules/dates'
import { type Board, stateOf, type Task } from '../../rules/tasks'
import { dayLabel, plural } from '../../ui/format'
import {
	ActionButton,
	Button,
	Card,
	Chip,
	type Column,
	DataTable,
	Field,
	Form,
	PageHeader,
	Stats,
	type Tone,
} from '../../ui/kit'
import { Layout, type Shell } from '../../ui/layout'

const STATE: Record<ReturnType<typeof stateOf>, { label: string; tone: Tone }> = {
	overdue: { label: 'Overdue', tone: 'bad' },
	today: { label: 'Due today', tone: 'warn' },
	upcoming: { label: 'Upcoming', tone: 'neutral' },
	someday: { label: 'No date', tone: 'neutral' },
	done: { label: 'Done', tone: 'good' },
}

/** The id of the part of the page every task write re-renders (http/write.ts). */
export const REGION = 'tasks'
const target = `#${REGION}`

function columns(today: Day): Column<Task>[] {
	return [
		{ label: 'Task', cell: (t) => t.title },
		{
			label: 'Due',
			cell: (t) => (t.due ? dayLabel(t.due, today) : ''),
			class: 'nowrap',
		},
		{
			label: 'Status',
			cell: (t) => {
				const s = STATE[stateOf(t, today)]
				return <Chip tone={s.tone}>{s.label}</Chip>
			},
		},
		{
			label: '',
			class: 'row-actions',
			cell: (t) => (
				<>
					<ActionButton action={`/tasks/${t.id}/toggle`} target={target}>
						{t.doneAt ? 'Reopen' : 'Done'}
					</ActionButton>
					<ActionButton
						action={`/tasks/${t.id}/remove`}
						target={target}
						tone="danger"
						label={`Remove ${t.title}`}
					>
						Remove
					</ActionButton>
				</>
			),
		},
	]
}

/** Everything a task write can change: the counts, the form, both lists. */
export const TasksRegion = (props: { board: Board; today: Day; problem?: Problem }) => {
	const { board, today, problem } = props
	return (
		<div id={REGION}>
			<Stats
				items={[
					{ label: 'Open', value: board.counts.open },
					{
						label: 'Overdue',
						value: board.counts.overdue,
						tone: board.counts.overdue ? 'bad' : 'neutral',
					},
					{ label: 'Due today', value: board.counts.dueToday, tone: 'warn' },
					{ label: 'Done this week', value: board.counts.doneThisWeek, tone: 'good' },
				]}
			/>
			<Card title="Add a task">
				<Form action="/tasks" target={target} class="row">
					<Field
						label="Task"
						name="title"
						placeholder="Call the plumber"
						value={problem?.values?.title}
						error={problem?.fields?.title}
						required
					/>
					<Field
						label="Due"
						name="due"
						type="date"
						value={problem?.values?.due}
						error={problem?.fields?.due}
					/>
					<Button>Add</Button>
				</Form>
				{problem && !problem.fields && <p class="error">{problem.message}</p>}
			</Card>
			<Card title={`To do (${board.counts.open})`}>
				<DataTable
					rows={board.open}
					columns={columns(today)}
					empty="Nothing to do. Add a task above."
				/>
			</Card>
			<Card title={`Finished this week (${plural(board.done.length, 'task')})`}>
				<DataTable
					rows={board.done}
					columns={columns(today)}
					empty="Nothing finished in the last seven days."
					rowClass={() => 'muted'}
				/>
			</Card>
		</div>
	)
}

export const TasksPage = (props: { shell: Shell; board: Board; today: Day }) => (
	<Layout shell={props.shell}>
		<PageHeader
			title="Tasks"
			sub="Most urgent first. Tasks finished more than 30 days ago are cleared away each night."
		/>
		<TasksRegion board={props.board} today={props.today} />
	</Layout>
)
