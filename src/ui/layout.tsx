import type { Child } from 'hono/jsx'
import { Banner } from './kit'

/** What every full page needs from the request (`shellFor` in http/context.ts makes it). */
export type Shell = { app: string; title: string; path: string; error?: string }

// The menu. Add a line here when a feature gets a page of its own.
const NAV = [
	{ href: '/', label: 'Home' },
	{ href: '/tasks', label: 'Tasks' },
	// new menu entries above this line (scripts/new-feature.mjs)
]

const here = (path: string, href: string) =>
	href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`)

/** The frame around every full page: head, menu, the error from a no-JavaScript post, content. */
export const Layout = (props: { shell: Shell; children: Child }) => (
	<html lang="en">
		<head>
			<meta charset="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<title>{`${props.shell.title} · ${props.shell.app}`}</title>
			<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
			<link rel="stylesheet" href="/css/app.css" />
			<script src="/js/htmx.min.js" defer />
		</head>
		<body>
			<header class="top">
				<a class="brand" href="/">
					{props.shell.app}
				</a>
				<nav>
					{NAV.map((n) => (
						<a href={n.href} aria-current={here(props.shell.path, n.href) ? 'page' : undefined}>
							{n.label}
						</a>
					))}
				</nav>
			</header>
			<main>
				{props.shell.error && <Banner tone="error">{props.shell.error}</Banner>}
				{props.children}
			</main>
		</body>
	</html>
)
