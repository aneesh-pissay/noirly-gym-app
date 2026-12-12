import { inArray } from 'drizzle-orm';
import { APP_CONFIG } from '@/config/app';
import { buildCatalog, type CatalogExercise } from '@/domain/catalog';
import { kv } from '@/storage/kv';
import { getDb } from '../index';
import { exercises } from '../schema';

const VERSION_KEY = 'catalog.version';

/** Database id for a workout-guide exercise (stable, so seeding is idempotent). */
export const wgExerciseId = (wgId: string) => `wg:${wgId}`;

/**
 * Inserts catalog exercises that aren't in the database yet. Existing rows are
 * left alone so user edits (custom media, archive) survive catalog updates.
 */
export async function seedCatalog(catalog: CatalogExercise[]): Promise<number> {
  const db = getDb();
  const ids = catalog.map(c => wgExerciseId(c.wgId));
  const existing = new Set<string>();
  for (let i = 0; i < ids.length; i += 200) {
    const rows = await db
      .select({ id: exercises.id })
      .from(exercises)
      .where(inArray(exercises.id, ids.slice(i, i + 200)));
    rows.forEach(r => existing.add(r.id));
  }
  const toInsert = catalog.filter(c => !existing.has(wgExerciseId(c.wgId)));
  for (let i = 0; i < toInsert.length; i += 50) {
    await db.insert(exercises).values(
      toInsert.slice(i, i + 50).map(c => ({
        id: wgExerciseId(c.wgId),
        source: 'wg' as const,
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
        archived: false,
      })),
    );
  }
  return toInsert.length;
}

export async function seedCatalogIfNeeded(): Promise<void> {
  const stored = kv.getNumber(VERSION_KEY) ?? 0;
  if (stored >= APP_CONFIG.catalogVersion) {
    return;
  }
  await seedCatalog(buildCatalog());
  kv.set(VERSION_KEY, APP_CONFIG.catalogVersion);
}
