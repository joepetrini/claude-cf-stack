# 0003. Server-rendered HTML with Hono JSX and htmx, no single-page app

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

A single-page app doubles the work: a JSON API, a client framework, client state that must agree with the server, and a second build. For forms, lists and dashboards, most of that buys nothing.

## Decision

Pages are rendered on the server with Hono JSX. Interactivity is htmx: a form posts in the background and the server answers with HTML that replaces one region of the page. The pattern is fixed:

- Every POST runs one action through `handleWrite` (`src/http/write.ts`).
- With htmx, the answer is the **region** the change affects, re-rendered whole (`TasksRegion` in `src/features/tasks/views.tsx`), so counts and lists in it are always right. There are no hand-patched fragments.
- Without JavaScript, the same form is a plain POST and the server redirects back (303), with `?error=` if it was refused. Every form works both ways because the kit's `Form` sets both `action` and `hx-post`.
- htmx is served from `public/js/htmx.min.js`, copied from the pinned npm package by `pnpm vendor`.

## Consequences

- One language and one render path. A page is a function of data.
- Re-rendering a region costs a little more HTML than a minimal patch, and is far simpler to keep correct.
- Rich client widgets (drag and drop, live charts) need a small script in `public/js/` and an ADR. Reach for that only when a screen really needs it.
