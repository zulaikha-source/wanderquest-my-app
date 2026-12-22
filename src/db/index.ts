import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

/**
 * Optional SSL for hosted PostgreSQL (e.g. Supabase). Set SQL_SSL="true".
 * The connection is encrypted; certificate-chain checking is relaxed because
 * Supabase's pooler uses its own CA that Node does not ship with.
 */
export function getSqlSslOption(): false | { rejectUnauthorized: boolean } {
  return process.env['SQL_SSL'] === 'true' ? { rejectUnauthorized: false } : false;
}

export function getSqlPort(): number {
  const port = Number(process.env['SQL_PORT']);
  return Number.isInteger(port) && port > 0 ? port : 5432;
}

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = (): Pool => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env['SQL_HOST'],
      port: getSqlPort(),
      ssl: getSqlSslOption(),
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      max: 10,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
export { pool };
