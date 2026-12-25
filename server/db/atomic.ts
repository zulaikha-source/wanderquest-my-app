import { db, type AppDatabase } from '../../src/db/index.ts';

/**
 * Database handle passed to "atomic" units of work.
 *
 * Cloudflare D1 (over HTTP) does not support interactive BEGIN/COMMIT
 * transactions, so WanderQuest never relies on them. Instead, every
 * integrity rule is enforced by the database itself:
 *   - UNIQUE / PRIMARY KEY constraints (one correct attempt per challenge,
 *     one stamp per destination, one copy of each shop item, ...)
 *   - single-statement conditional updates
 *       e.g. UPDATE users SET coins = coins - 40 WHERE id = ? AND coins >= 40
 *   - relative increments (total_points = total_points + 20) instead of
 *     read-modify-write, so concurrent requests cannot lose updates.
 */
export type Tx = AppDatabase;

export async function runAtomic<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
  return work(db);
}
