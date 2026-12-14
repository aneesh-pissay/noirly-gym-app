import { eq, inArray } from 'drizzle-orm';
import { APP_CONFIG } from '@/config/app';
import { buildCatalog, type CatalogExercise } from '@/domain/catalog';
import { kv } from '@/storage/kv';
import { getDb } from '../index';
import { exercises, routineItems, sessionExercises, setLogs } from '../schema';

export { wgExerciseId, listExerciseId } from '@/domain/catalog';

const VERSION_KEY = 'catalog.version';

const columns = (c: CatalogExercise) => ({
  wgId: c.wgId,
  slug: c.slug,
  name: c.name,
  exerciseType: c.exerciseType,
  equipment: c.equipment,
  primaryMuscles: c.primaryMuscles,
  secondaryMuscles: c.secondaryMuscles,
  isUnilateral: c.isUnilateral,
  isFloor: c.isFloor,
  isStretch: c.isStretch,
  benchType: c.benchType,
  instructions: c.instructions,
});

/**
 * Inserts built-in exercises that aren't in the database yet and refreshes the details of
 * ones that are. The user's own choices on a row (attached media, archived) are kept.
 * Returns how many rows were inserted.
 */
export async function seedCatalog(catalog: CatalogExercise[]): Promise<number> {
  const db = getDb();
  const ids = catalog.map(c => c.id);
  const existing = new Set<string>();
  for (let i = 0; i < ids.length; i += 200) {
    const rows = await db
      .select({ id: exercises.id })
      .from(exercises)
      .where(inArray(exercises.id, ids.slice(i, i + 200)));
    rows.forEach(r => existing.add(r.id));
  }
  for (const c of catalog.filter(x => existing.has(x.id))) {
    await db.update(exercises).set(columns(c)).where(eq(exercises.id, c.id));
  }
  const toInsert = catalog.filter(c => !existing.has(c.id));
  for (let i = 0; i < toInsert.length; i += 50) {
    await db
      .insert(exercises)
      .values(
        toInsert
          .slice(i, i + 50)
          .map(c => ({ id: c.id, source: 'wg' as const, ...columns(c), archived: false })),
      );
  }
  return toInsert.length;
}

/**
 * Removes built-in exercises that are no longer in the list. One that a routine or a logged
 * workout uses is archived instead, so history and routines keep its name.
 */
export async function pruneCatalog(
  catalog: CatalogExercise[],
): Promise<{ deleted: number; archived: number }> {
  const db = getDb();
  const keep = new Set(catalog.map(c => c.id));
  const builtIn = await db
    .select({ id: exercises.id })
    .from(exercises)
    .where(eq(exercises.source, 'wg'));
  const stale = builtIn.map(r => r.id).filter(id => !keep.has(id));
  if (stale.length === 0) {
    return { deleted: 0, archived: 0 };
  }
  const used = new Set<string>();
  for (const table of [routineItems, sessionExercises, setLogs]) {
    const rows = await db.selectDistinct({ id: table.exerciseId }).from(table);
    rows.forEach(r => used.add(r.id));
  }
  const toArchive = stale.filter(id => used.has(id));
  const toDelete = stale.filter(id => !used.has(id));
  for (let i = 0; i < toArchive.length; i += 200) {
    await db
      .update(exercises)
      .set({ archived: true })
      .where(inArray(exercises.id, toArchive.slice(i, i + 200)));
  }
  for (let i = 0; i < toDelete.length; i += 200) {
    await db.delete(exercises).where(inArray(exercises.id, toDelete.slice(i, i + 200)));
  }
  return { deleted: toDelete.length, archived: toArchive.length };
}

export async function seedCatalogIfNeeded(): Promise<void> {
  const stored = kv.getNumber(VERSION_KEY) ?? 0;
  if (stored >= APP_CONFIG.catalogVersion) {
    return;
  }
  const catalog = buildCatalog();
  await seedCatalog(catalog);
  await pruneCatalog(catalog);
  kv.set(VERSION_KEY, APP_CONFIG.catalogVersion);
}
