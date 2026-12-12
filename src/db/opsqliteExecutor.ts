import { open } from '@op-engineering/op-sqlite';
import type { SqlExecutor } from './executor';

/** Opens the on-device database with op-sqlite. */
export function openOpSqliteExecutor(name: string): SqlExecutor {
  const db = open({ name });
  db.executeSync('PRAGMA foreign_keys = ON');
  db.executeSync('PRAGMA journal_mode = WAL');
  return {
    async query(sql, params = []) {
      const res = await db.executeRaw(sql, params);
      return res.rawRows as unknown[][];
    },
    async run(sql, params = []) {
      await db.execute(sql, params);
    },
  };
}
