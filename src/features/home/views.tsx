import type { Day } from '../../rules/dates'
import type { Board } from '../../rules/tasks'
import { dayLabel, longDay, plural } from '../../ui/format'
import { Card, DataTable, LinkButton, PageHeader, Stats } from '../../ui/kit'
import { Layout, type Shell } from '../../ui/layout'

/** The start page: today's numbers and the next few things to do. */
export const HomePage = (props: { shell: Shell; board: Board; today: Day }) => {
	const { board, today } = props
	return (
		<Layout shell={props.shell}>
			<PageHeader
				title={longDay(today)}
				sub={`${plural(board.counts.open, 'open task')}.`}
				actions={<LinkButton href="/tasks">All tasks</LinkButton>}
			/>
			<Stats
				items={[
					{
						label: 'Overdue',
						value: board.counts.overdue,
						tone: board.counts.overdue ? 'bad' : 'neutral',
					},
					{ label: 'Due today', value: board.counts.dueToday, tone: 'warn' },
					{ label: 'Done this week', value: board.counts.doneThisWeek, tone: 'good' },
				]}
			/>
			<Card title="Next up">
				<DataTable
					rows={board.open.slice(0, 5)}
					columns={[
						{ label: 'Task', cell: (t) => t.title },
						{ label: 'Due', cell: (t) => (t.due ? dayLabel(t.due, today) : ''), class: 'nowrap' },
					]}
					empty="Nothing to do."
				/>
			</Card>
		</Layout>
	)
}
