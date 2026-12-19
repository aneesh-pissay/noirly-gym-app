/// <reference types="node" />
/**
 * Test-only SqlExecutor backed by sql.js (SQLite compiled to WebAssembly).
 */
import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import type { SqlExecutor } from '@/db/executor';
import type { MigrationBundle } from '@/db/migrator';
import { setDatabase } from '@/db';

export async function createSqlJsExecutor(): Promise<SqlExecutor> {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON');
  return {
    async query(sql, params = []) {
      const res = db.exec(sql, params as any);
      return res.length ? (res[0].values as unknown[][]) : [];
    },
    async run(sql, params = []) {
      db.run(sql, params as any);
    },
  };
}

/** Reads the migration bundle from disk (the app bundles it via babel inline-import). */
export function loadMigrationBundle(): MigrationBundle {
  const dir = path.join(__dirname, '..', 'src', 'db', 'migrations');
  const journal = JSON.parse(fs.readFileSync(path.join(dir, 'meta', '_journal.json'), 'utf8'));
  const migrations: Record<string, string> = {};
  for (const entry of journal.entries) {
    const key = `m${String(entry.idx).padStart(4, '0')}`;
    migrations[key] = fs.readFileSync(path.join(dir, `${entry.tag}.sql`), 'utf8');
  }
  return { journal, migrations };
}

/** Fresh in-memory database installed as the app database. */
export async function setupTestDb() {
  const executor = await createSqlJsExecutor();
  return setDatabase(executor, loadMigrationBundle());
}
