import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

/*
 * `npx drizzle-kit push --config=src/db/drizzle.config.ts` creates/updates the
 * tables from src/db/schema.ts.
 *
 *   DB_DRIVER="d1"    -> pushes to Cloudflare D1 (via the Cloudflare API)
 *   DB_DRIVER="local" -> pushes to the local SQLite file (default ./local.db)
 */
const driver = process.env['DB_DRIVER']?.trim().toLowerCase() === 'd1' ? 'd1' : 'local';

function required(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) throw new Error(`${key} must be set in .env when DB_DRIVER="d1".`);
  return value;
}

export default driver === 'd1'
  ? defineConfig({
      schema: './src/db/schema.ts',
      out: './drizzle',
      dialect: 'sqlite',
      driver: 'd1-http',
      dbCredentials: {
        accountId: required('CLOUDFLARE_ACCOUNT_ID'),
        databaseId: required('CLOUDFLARE_D1_DATABASE_ID'),
        token: required('CLOUDFLARE_D1_TOKEN'),
      },
      verbose: true,
    })
  : defineConfig({
      schema: './src/db/schema.ts',
      out: './drizzle',
      dialect: 'sqlite',
      dbCredentials: {
        url: process.env['LOCAL_DB_URL']?.trim() || 'file:local.db',
      },
      verbose: true,
    });
