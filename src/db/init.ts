import { APP_CONFIG } from '@/config/app';
import migrations from './migrations/migrations';
import { setDatabase } from './index';
import { openOpSqliteExecutor } from './opsqliteExecutor';
import { seedCatalogIfNeeded } from './seed/seedCatalog';
import { removeStarterRoutinesOnce } from './seed/seedRoutines';

let initPromise: Promise<void> | null = null;

/** Opens the database, migrates it, seeds the exercise catalog and clears old starter routines. */
export function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await setDatabase(openOpSqliteExecutor(APP_CONFIG.dbName), migrations);
      await seedCatalogIfNeeded();
      await removeStarterRoutinesOnce();
    })();
  }
  return initPromise;
}
