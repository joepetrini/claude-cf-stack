import { drizzle } from 'drizzle-orm/d1'
import * as schema from './schema'

/** The database handle. `withDb` puts one on every request as `c.var.db`. */
export const getDb = (d1: D1Database) => drizzle(d1, { schema })
export type DB = ReturnType<typeof getDb>

/** A new row id. Ids are random, so they never leak how many rows there are. */
export const newId = () => crypto.randomUUID()
