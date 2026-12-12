import { asc, eq, inArray, sql } from 'drizzle-orm';
import { getDb } from '../index';
import { newId } from '../id';
import { exercises, routineItems, routines, type RoutineRow } from '../schema';

export type RoutineItemInput = {
  exerciseId: string;
  targetSets: number;
  repMin: number;
  repMax: number;
  restSec: number;
  supersetGroup?: string | null;
};

export type RoutineInput = {
  name: string;
  notes?: string | null;
  items: RoutineItemInput[];
};

export type RoutineSummary = RoutineRow & { itemCount: number; exerciseNames: string[] };

export type RoutineItemDetail = RoutineItemInput & {
  id: string;
  sortOrder: number;
  exerciseName: string;
};

export type RoutineDetail = RoutineRow & { items: RoutineItemDetail[] };

export async function listRoutines(): Promise<RoutineSummary[]> {
  const db = getDb();
  const rs = await db
    .select()
    .from(routines)
    .orderBy(asc(routines.sortOrder), asc(routines.createdAt));
  if (rs.length === 0) {
    return [];
  }
  const items = await db
    .select({
      routineId: routineItems.routineId,
      sortOrder: routineItems.sortOrder,
      name: exercises.name,
    })
    .from(routineItems)
    .innerJoin(exercises, eq(exercises.id, routineItems.exerciseId))
    .where(
      inArray(
        routineItems.routineId,
        rs.map(r => r.id),
      ),
    )
    .orderBy(asc(routineItems.sortOrder));
  return rs.map(r => {
    const mine = items.filter(i => i.routineId === r.id);
    return { ...r, itemCount: mine.length, exerciseNames: mine.map(i => i.name) };
  });
}

export async function getRoutine(id: string): Promise<RoutineDetail | undefined> {
  const db = getDb();
  const [r] = await db.select().from(routines).where(eq(routines.id, id)).limit(1);
  if (!r) {
    return undefined;
  }
  const items = await db
    .select({
      id: routineItems.id,
      exerciseId: routineItems.exerciseId,
      sortOrder: routineItems.sortOrder,
      targetSets: routineItems.targetSets,
      repMin: routineItems.repMin,
      repMax: routineItems.repMax,
      restSec: routineItems.restSec,
      supersetGroup: routineItems.supersetGroup,
      exerciseName: exercises.name,
    })
    .from(routineItems)
    .innerJoin(exercises, eq(exercises.id, routineItems.exerciseId))
    .where(eq(routineItems.routineId, id))
    .orderBy(asc(routineItems.sortOrder));
  return { ...r, items };
}

async function writeItems(routineId: string, items: RoutineItemInput[]) {
  const db = getDb();
  await db.delete(routineItems).where(eq(routineItems.routineId, routineId));
  if (items.length === 0) {
    return;
  }
  await db.insert(routineItems).values(
    items.map((it, idx) => ({
      id: newId(),
      routineId,
      exerciseId: it.exerciseId,
      sortOrder: idx,
      targetSets: it.targetSets,
      repMin: Math.min(it.repMin, it.repMax),
      repMax: Math.max(it.repMin, it.repMax),
      restSec: it.restSec,
      supersetGroup: it.supersetGroup || null,
    })),
  );
}

export async function createRoutine(
  input: RoutineInput,
  opts: { isStarter?: boolean } = {},
): Promise<string> {
  const db = getDb();
  const now = Date.now();
  const [{ max }] = await db
    .select({ max: sql<number>`coalesce(max(${routines.sortOrder}), -1)` })
    .from(routines);
  const id = newId();
  await db.insert(routines).values({
    id,
    name: input.name.trim(),
    notes: input.notes ?? null,
    isStarter: opts.isStarter ?? false,
    sortOrder: Number(max) + 1,
    createdAt: now,
    updatedAt: now,
  });
  await writeItems(id, input.items);
  return id;
}

export async function updateRoutine(id: string, input: RoutineInput): Promise<void> {
  await getDb()
    .update(routines)
    .set({ name: input.name.trim(), notes: input.notes ?? null, updatedAt: Date.now() })
    .where(eq(routines.id, id));
  await writeItems(id, input.items);
}

export async function duplicateRoutine(id: string, copyName: string): Promise<string | undefined> {
  const r = await getRoutine(id);
  if (!r) {
    return undefined;
  }
  return createRoutine({ name: copyName, notes: r.notes, items: r.items });
}

/** Deletes the starter routines earlier builds added on first launch. Past sessions stay. */
export async function deleteStarterRoutines(): Promise<void> {
  await getDb().delete(routines).where(eq(routines.isStarter, true));
}

export async function deleteRoutine(id: string): Promise<void> {
  await getDb().delete(routines).where(eq(routines.id, id));
}

/** Saves a new order for the routine list. */
export async function reorderRoutines(orderedIds: string[]): Promise<void> {
  const db = getDb();
  for (let i = 0; i < orderedIds.length; i++) {
    await db.update(routines).set({ sortOrder: i }).where(eq(routines.id, orderedIds[i]));
  }
}
