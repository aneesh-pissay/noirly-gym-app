/**
 * Holds the app's database instance. The app calls initDatabase() once at start;
 * tests call setDatabase() with an in-memory database.
 */
import { createDatabase, type AppDatabase } from './drizzle';
import { serialized, type SqlExecutor } from './executor';
import { runMigrations, type MigrationBundle } from './migrator';

let current: AppDatabase | null = null;
let currentExecutor: SqlExecutor | null = null;

export function getDb(): AppDatabase {
  if (!current) {
    throw new Error('Database not initialised. Call initDatabase() first.');
  }
  return current;
}

export function getExecutor(): SqlExecutor {
  if (!currentExecutor) {
    throw new Error('Database not initialised. Call initDatabase() first.');
  }
  return currentExecutor;
}

export async function setDatabase(executor: SqlExecutor, bundle: MigrationBundle) {
  const ex = serialized(executor);
  await runMigrations(ex, bundle);
  currentExecutor = ex;
  current = createDatabase(ex);
  return current;
}

export type { AppDatabase } from './drizzle';
