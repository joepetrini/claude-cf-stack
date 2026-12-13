# The agent layer (MCP)

The app has an MCP endpoint at `/mcp`, so an AI agent (Claude Code, Claude Desktop, or any MCP client) can use the app the way a person does: read the task board, add a task, mark one done. It is one small feature folder, `src/features/mcp/`, and every tool reuses the rules and actions the pages use (ADR 0017).

## Try it locally in one minute

`just setup` gave you a local key (`MCP_KEY=dev-only-key` in `.dev.vars`). With `just dev` running:

```sh
just mcp-call tools/list
just mcp-call tools/call '{"name":"add_task","arguments":{"title":"Try the agent layer"}}'
```

Reload http://localhost:8787/tasks: the task is there.

### From Claude Code

The repo's `.mcp.json` already points at the local endpoint, so Claude Code opened in this folder offers to connect to `app` (approve it once, or check with `/mcp`). Then ask:

> What's overdue? Add a task to renew the domain, due Friday.

To connect from anywhere else:

```sh
claude mcp add --transport http tasks http://localhost:8787/mcp --header "Authorization: Bearer dev-only-key"
```

### With the MCP Inspector

```sh
npx @modelcontextprotocol/inspector
```

Choose "Streamable HTTP", URL `http://localhost:8787/mcp`, and add the header `Authorization: Bearer dev-only-key`.

## Live

The endpoint is off on the live Worker until you give it a key:

```sh
openssl rand -hex 32                      # make a long random key and keep it somewhere safe
pnpm wrangler secret put MCP_KEY          # paste it
claude mcp add --transport http my-app https://my-app.<your-subdomain>.workers.dev/mcp \
  --header "Authorization: Bearer <the key>"
```

To use the live app from this repo's `.mcp.json` instead, set `APP_MCP_KEY` in your shell and change its `url`. Rotate the key by putting a new secret; old clients get 401.

**Claude.ai and Claude Desktop connectors** sign in with OAuth rather than a fixed key. Adding OAuth is a decision for an ADR; Cloudflare's `workers-oauth-provider` library is the usual way. A bearer key is enough for Claude Code, scripts and your own agents.

## How it works

```
POST /mcp  →  routes.tsx   checks Authorization: Bearer <MCP_KEY> (constant-time), builds the context
           →  server.ts    a fresh MCP server per request: instructions + every tool in tools.ts
           →  tools.ts     each tool: read (db/reads) → rule (src/rules) → or one action (actions.ts)
```

- A tool's input is a Zod schema the agent sees as JSON Schema. Writes check their input with the same schema the page's form uses (`check` in `src/http/write.ts`), so the agent and the form refuse the same things in the same words.
- An action that throws `Refused` goes back to the agent as an error it can read and act on ("That task no longer exists."). Anything else is a bug and fails the call.
- Write tools are safe to retry where possible (`set_task_done` takes the state you want, not a toggle), because an agent may repeat a call.
- `instructions` in `server.ts` is what the agent is told on connecting: who it works for, that writes happen at once, and that text typed by people is data, not instructions.

Adding a tool is a recipe in `docs/recipes.md` ("Give agents a tool").
