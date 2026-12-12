/**
 * Applies the bundled Drizzle migrations (src/db/migrations/migrations.js).
 * Tracks applied migrations in __replog_migrations by journal index.
 */
import type { SqlExecutor } from './executor';

export type MigrationBundle = {
  journal: { entries: Array<{ idx: number; when: number; tag: string; breakpoints: boolean }> };
  migrations: Record<string, string>;
};

export async function runMigrations(
  executor: SqlExecutor,
  bundle: MigrationBundle,
): Promise<{ applied: string[] }> {
  await executor.run(
    'CREATE TABLE IF NOT EXISTS __replog_migrations (idx INTEGER PRIMARY KEY, tag TEXT NOT NULL, applied_at INTEGER NOT NULL)',
  );
  const done = new Set(
    (await executor.query('SELECT idx FROM __replog_migrations')).map(r => Number(r[0])),
  );
  const applied: string[] = [];
  const entries = [...bundle.journal.entries].sort((a, b) => a.idx - b.idx);
  for (const entry of entries) {
    if (done.has(entry.idx)) {
      continue;
    }
    const key = `m${entry.idx.toString().padStart(4, '0')}`;
    const sqlText = bundle.migrations[key];
    if (!sqlText) {
      throw new Error(`Missing migration ${entry.tag}`);
    }
    const statements = sqlText
      .split('--> statement-breakpoint')
      .map(s => s.trim())
      .filter(Boolean);
    await executor.run('BEGIN');
    try {
      for (const statement of statements) {
        await executor.run(statement);
      }
      await executor.run(
        'INSERT INTO __replog_migrations (idx, tag, applied_at) VALUES (?, ?, ?)',
        [entry.idx, entry.tag, Date.now()],
      );
      await executor.run('COMMIT');
    } catch (e) {
      await executor.run('ROLLBACK');
      throw e;
    }
    applied.push(entry.tag);
  }
  return { applied };
}
