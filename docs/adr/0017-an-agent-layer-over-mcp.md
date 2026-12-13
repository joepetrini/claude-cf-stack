# 0017. The agent layer is an MCP endpoint whose tools reuse the rules and actions

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

People increasingly want to use an app through an AI agent: ask what is overdue, add a task from a chat. If the agent gets its own API with its own logic, it soon disagrees with the pages about what is true, and every rule is written twice.

## Decision

- The app serves MCP over HTTP at `/mcp` (`src/features/mcp/`), using the official `@modelcontextprotocol/server` SDK, one fresh server per request.
- A tool is an adapter, like a route: it reads with `src/db/reads.ts`, decides with a rule from `src/rules/`, and writes only by calling an action from a feature's `actions.ts`. A tool never queries the database itself (Biome blocks Drizzle in `tools.ts`). Write tools check input with the same Zod schema as the matching form.
- Access is a bearer key, the `MCP_KEY` secret, compared in constant time. With no key set, `/mcp` answers 404, so the live endpoint is off until someone turns it on.
- Write tools take the state wanted rather than toggling, so a repeated call is harmless.
- `.mcp.json` points Claude Code at the local endpoint, so the agent building the app can also use it.

## Consequences

- Exposing a feature to agents is a few lines per tool, and the agent can never disagree with the pages.
- One key gives full access; there are no per-user permissions. Per-user access, or connecting from claude.ai and Claude Desktop, needs OAuth: write a new ADR when it is needed.
- The tool list is part of the app's surface: changing a tool's name or input breaks clients that use it.
