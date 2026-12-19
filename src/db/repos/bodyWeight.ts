import { asc, eq } from 'drizzle-orm';
import { getDb } from '../index';
import { newId } from '../id';
import { bodyWeight, type BodyWeightRow } from '../schema';

export async function listBodyWeight(): Promise<BodyWeightRow[]> {
  return getDb().select().from(bodyWeight).orderBy(asc(bodyWeight.date));
}

/** One entry per day: logging again on the same day replaces it. */
export async function logBodyWeight(date: string, weightKg: number): Promise<void> {
  const db = getDb();
  const [existing] = await db.select().from(bodyWeight).where(eq(bodyWeight.date, date)).limit(1);
  if (existing) {
    await db.update(bodyWeight).set({ weightKg }).where(eq(bodyWeight.id, existing.id));
  } else {
    await db.insert(bodyWeight).values({ id: newId(), date, weightKg });
  }
}

export async function deleteBodyWeight(id: string): Promise<void> {
  await getDb().delete(bodyWeight).where(eq(bodyWeight.id, id));
}
