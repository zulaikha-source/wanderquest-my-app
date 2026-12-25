import { createClient, type Client } from '@libsql/client';
import { drizzle as drizzleLibsql } from 'drizzle-orm/libsql';
import { drizzle as drizzleProxy } from 'drizzle-orm/sqlite-proxy';
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import * as schema from './schema.ts';

/*
 * Database connection (Drizzle ORM, SQLite dialect).
 *
 *   DB_DRIVER="d1"     -> Cloudflare D1 through the Cloudflare REST API
 *                         (needs CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID,
 *                          CLOUDFLARE_D1_TOKEN)
 *   DB_DRIVER="local"  -> a local SQLite file (default: ./local.db), for development
 *
 * Every query goes through Drizzle's query builder, so values are always sent
 * as bound parameters (never string-concatenated) -> SQL-injection safe.
 */

export type AppDatabase = BaseSQLiteDatabase<'async', unknown, typeof schema>;

export type DbDriver = 'd1' | 'local';

export function getDbDriver(): DbDriver {
  return process.env['DB_DRIVER']?.trim().toLowerCase() === 'd1' ? 'd1' : 'local';
}

// ---------------------------------------------------------------------------
// Cloudflare D1 over HTTPS
// ---------------------------------------------------------------------------

interface D1RawResponse {
  success: boolean;
  errors?: Array<{ code: number; message: string }>;
  result?: Array<{
    success?: boolean;
    results?: { columns: string[]; rows: unknown[][] } | Array<Record<string, unknown>>;
  }>;
}

function requireEnv(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(`${key} must be set when DB_DRIVER="d1".`);
  }
  return value;
}

export class D1HttpError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'D1HttpError';
  }
}

function createD1HttpClient() {
  const accountId = requireEnv('CLOUDFLARE_ACCOUNT_ID');
  const databaseId = requireEnv('CLOUDFLARE_D1_DATABASE_ID');
  const token = requireEnv('CLOUDFLARE_D1_TOKEN');
  // Overridable only so the automated tests can point at a local D1 emulator.
  const apiBase = (process.env['CLOUDFLARE_API_BASE']?.trim() || 'https://api.cloudflare.com/client/v4').replace(/\/$/, '');
  const url = `${apiBase}/accounts/${encodeURIComponent(accountId)}/d1/database/${encodeURIComponent(databaseId)}/raw`;

  return async function query(sqlText: string, params: unknown[]): Promise<unknown[][]> {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ sql: sqlText, params }),
    });

    const data = (await res.json().catch(() => null)) as D1RawResponse | null;
    if (!res.ok || !data?.success) {
      const detail = data?.errors?.map((e) => e.message).join('; ') || res.statusText;
      throw new D1HttpError(`D1 query failed (${res.status}): ${detail}`, res.status);
    }

    const results = data.result?.[0]?.results;
    if (!results) return [];
    if (Array.isArray(results)) {
      return results.map((row) => Object.values(row));
    }
    return results.rows ?? [];
  };
}

function createD1Database(): AppDatabase {
  const query = createD1HttpClient();
  return drizzleProxy(
    async (sqlText, params, method) => {
      const rows = await query(sqlText, params);
      if (method === 'get') {
        // Drizzle expects a single row for .get(); undefined when no row
        return { rows: (rows[0] ?? undefined) as unknown as unknown[] };
      }
      return { rows };
    },
    { schema }
  ) as unknown as AppDatabase;
}

// ---------------------------------------------------------------------------
// Local SQLite file (development / tests)
// ---------------------------------------------------------------------------

declare global {
  var _wqLibsqlClient: Client | undefined;
  var _wqDatabase: AppDatabase | undefined;
}

function createLocalDatabase(): AppDatabase {
  if (!global._wqLibsqlClient) {
    const url = process.env['LOCAL_DB_URL']?.trim() || 'file:local.db';
    global._wqLibsqlClient = createClient({ url });
  }
  return drizzleLibsql(global._wqLibsqlClient, { schema }) as unknown as AppDatabase;
}

function createDatabase(): AppDatabase {
  if (!global._wqDatabase) {
    global._wqDatabase = getDbDriver() === 'd1' ? createD1Database() : createLocalDatabase();
  }
  return global._wqDatabase;
}

export const db: AppDatabase = createDatabase();

/** Close open connections (used by the test runner). */
export async function closeDatabase(): Promise<void> {
  global._wqLibsqlClient?.close();
  global._wqLibsqlClient = undefined;
  global._wqDatabase = undefined;
}

/** True when an error comes from a UNIQUE / PRIMARY KEY constraint. */
export function isUniqueViolation(err: unknown): boolean {
  const text = String(
    (err as { cause?: { message?: string } })?.cause?.message ??
      (err as { message?: string })?.message ??
      err
  );
  return /UNIQUE constraint failed|PRIMARY KEY|SQLITE_CONSTRAINT/i.test(text);
}

/**
 * Per-connection setup. Cloudflare D1 enforces foreign keys by default; a local
 * SQLite file does not, so ON DELETE CASCADE needs this PRAGMA there.
 */
export async function prepareDatabase(): Promise<void> {
  if (getDbDriver() === 'local' && global._wqLibsqlClient) {
    await global._wqLibsqlClient.execute('PRAGMA foreign_keys = ON');
  }
}
