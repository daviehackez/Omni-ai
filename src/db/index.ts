import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

// Connection pooling
const sql = postgres({
  host: process.env.SQL_HOST,
  database: process.env.SQL_DB_NAME,
  username: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  max: 10,
});

export const db = drizzle(sql, { schema });
