import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import * as appSchema from './app-schema'
import * as authSchema from './auth-schema'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is required to connect to the database.')
}

const globalForDatabase = globalThis as typeof globalThis & {
  pgPool?: Pool
}

const pool =
  globalForDatabase.pgPool ??
  new Pool({
    connectionString,
    max: 5,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForDatabase.pgPool = pool
}

export const db = drizzle(pool, {
  schema: {
    ...authSchema,
    ...appSchema,
  },
})
