/**
 * Builds a Drizzle database on top of any SqlExecutor using the sqlite-proxy driver.
 *
 * Why not drizzle-orm/op-sqlite? Its driver (drizzle-orm 0.45) calls methods
 * that op-sqlite 15+ removed (executeAsync, executeRawAsync, sync execute), so
 * reads silently return no rows. See docs/decisions.md.
 */
import { drizzle, type SqliteRemoteDatabase } from 'drizzle-orm/sqlite-proxy';
import * as schema from './schema';
import type { SqlExecutor, SqlParam } from './executor';

export type AppDatabase = SqliteRemoteDatabase<typeof schema>;

export function createDatabase(executor: SqlExecutor): AppDatabase {
  return drizzle(
    async (sql, params, method) => {
      const p = params as SqlParam[];
      if (method === 'run') {
        await executor.run(sql, p);
        return { rows: [] };
      }
      const rows = await executor.query(sql, p);
      if (method === 'get') {
        return { rows: (rows[0] ?? undefined) as unknown as unknown[] };
      }
      return { rows };
    },
    { schema },
  );
}
