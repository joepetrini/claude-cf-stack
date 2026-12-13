import { defineConfig } from 'drizzle-kit'

// `pnpm db:generate` compares src/db/schema.ts with the migrations already written and adds one
// new SQL file for the difference (docs/adr/0004-drizzle-and-append-only-migrations.md).
export default defineConfig({
	dialect: 'sqlite',
	schema: './src/db/schema.ts',
	out: './migrations',
})
