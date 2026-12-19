import { and, asc, eq, gte, inArray, isNotNull } from 'drizzle-orm';
import { buildSnapshot, type PrSnapshot } from '@/domain/pr';
import { exerciseSessionPoints, toRegions, type ExerciseSessionPoint } from '@/domain/summary';
import { sumRegionSets, type MuscleRegion } from '@/domain/muscles';
import { getDb } from '../index';
import { exercises, sessions, setLogs } from '../schema';

/** Per-session best e1RM, top weight and volume for one exercise, oldest first. */
export async function exerciseHistory(exerciseId: string): Promise<ExerciseSessionPoint[]> {
  const rows = await getDb()
    .select({ set: setLogs, startedAt: sessions.startedAt })
    .from(setLogs)
    .innerJoin(sessions, eq(sessions.id, setLogs.sessionId))
    .where(
      and(
        eq(setLogs.exerciseId, exerciseId),
        isNotNull(setLogs.completedAt),
        isNotNull(sessions.endedAt),
      ),
    )
    .orderBy(asc(sessions.startedAt));
  return exerciseSessionPoints(
    rows.map(r => ({
      ...r.set,
      completed: true,
      sessionStartedAt: r.startedAt,
    })),
  );
}

export async function prSnapshotFor(exerciseId: string): Promise<PrSnapshot> {
  const rows = await getDb()
    .select()
    .from(setLogs)
    .where(and(eq(setLogs.exerciseId, exerciseId), isNotNull(setLogs.completedAt)));
  return buildSnapshot(rows);
}

export type PrBoardRow = {
  exerciseId: string;
  name: string;
  snapshot: PrSnapshot;
  lastDone: number;
};

/** Records for every exercise that has at least one completed working set. */
export async function prBoard(): Promise<PrBoardRow[]> {
  const rows = await getDb()
    .select({ set: setLogs, name: exercises.name })
    .from(setLogs)
    .innerJoin(exercises, eq(exercises.id, setLogs.exerciseId))
    .where(isNotNull(setLogs.completedAt));
  const grouped = new Map<string, { name: string; sets: typeof rows; lastDone: number }>();
  for (const r of rows) {
    const g = grouped.get(r.set.exerciseId) ?? { name: r.name, sets: [], lastDone: 0 };
    g.sets.push(r);
    g.lastDone = Math.max(g.lastDone, r.set.completedAt ?? 0);
    grouped.set(r.set.exerciseId, g);
  }
  return [...grouped.entries()]
    .map(([exerciseId, g]) => ({
      exerciseId,
      name: g.name,
      snapshot: buildSnapshot(g.sets.map(s => s.set)),
      lastDone: g.lastDone,
    }))
    .filter(r => r.snapshot.best1RM > 0)
    .sort((a, b) => b.lastDone - a.lastDone);
}

/** Sets per muscle region (primary = 1, secondary = 0.5) completed since `from`. */
export async function muscleVolumeSince(
  from: number,
): Promise<Partial<Record<MuscleRegion, number>>> {
  const db = getDb();
  const sets = await db
    .select({ exerciseId: setLogs.exerciseId, type: setLogs.type })
    .from(setLogs)
    .where(and(isNotNull(setLogs.completedAt), gte(setLogs.completedAt, from)));
  const work = sets.filter(s => s.type !== 'warmup');
  if (work.length === 0) {
    return {};
  }
  const ids = [...new Set(work.map(s => s.exerciseId))];
  const exRows = await db.select().from(exercises).where(inArray(exercises.id, ids));
  const byId = new Map(exRows.map(e => [e.id, e]));
  return sumRegionSets(
    work
      .map(s => byId.get(s.exerciseId))
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .map(e => ({
        primary: toRegions(e.primaryMuscles),
        secondary: toRegions(e.secondaryMuscles),
      })),
  );
}

/** Ids of exercises the user has logged at least once. */
export async function loggedExerciseIds(): Promise<string[]> {
  const rows = await getDb()
    .selectDistinct({ id: setLogs.exerciseId })
    .from(setLogs)
    .where(isNotNull(setLogs.completedAt));
  return rows.map(r => r.id);
}
