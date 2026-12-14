import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt, max, ne, sql } from 'drizzle-orm';
import { applyToSnapshot, buildSnapshot, detectPr, type PrResult } from '@/domain/pr';
import { summarizeSession, type SessionSummary } from '@/domain/summary';
import { getDb } from '../index';
import { newId } from '../id';
import {
  exercises,
  sessionExercises,
  sessions,
  setLogs,
  type ExerciseRow,
  type SessionExerciseRow,
  type SessionRow,
  type SetLogRow,
} from '../schema';
import { getRoutine } from './routines';

export type SetType = SetLogRow['type'];

export type SessionSlot = SessionExerciseRow & {
  exercise: ExerciseRow;
  sets: SetLogRow[];
};

export type SessionDetail = SessionRow & { slots: SessionSlot[] };

/** The unfinished session, if the app was closed mid-workout. */
export async function getActiveSession(): Promise<SessionRow | undefined> {
  const rows = await getDb()
    .select()
    .from(sessions)
    .where(isNull(sessions.endedAt))
    .orderBy(desc(sessions.startedAt))
    .limit(1);
  return rows[0];
}

/** Completed working sets from the most recent finished session that did this exercise. */
export async function lastSetsForExercise(
  exerciseId: string,
  excludeSessionId?: string,
): Promise<SetLogRow[]> {
  const db = getDb();
  const conditions = [eq(setLogs.exerciseId, exerciseId), isNotNull(setLogs.completedAt)];
  if (excludeSessionId) {
    conditions.push(ne(setLogs.sessionId, excludeSessionId));
  }
  const [latest] = await db
    .select({ sessionId: setLogs.sessionId, at: max(setLogs.completedAt) })
    .from(setLogs)
    .where(and(...conditions))
    .groupBy(setLogs.sessionId)
    .orderBy(desc(max(setLogs.completedAt)))
    .limit(1);
  if (!latest) {
    return [];
  }
  return db
    .select()
    .from(setLogs)
    .where(
      and(
        eq(setLogs.sessionId, latest.sessionId),
        eq(setLogs.exerciseId, exerciseId),
        isNotNull(setLogs.completedAt),
      ),
    )
    .orderBy(asc(setLogs.setIndex));
}

/** Planned set rows pre-filled from the last time the exercise was done. */
async function plannedSets(
  exerciseId: string,
  count: number,
  reps: number | null,
): Promise<Array<Pick<SetLogRow, 'type' | 'weightKg' | 'reps'>>> {
  const last = (await lastSetsForExercise(exerciseId)).filter(s => s.type !== 'warmup');
  const planned = [];
  for (let i = 0; i < count; i++) {
    const src = last[i] ?? last[last.length - 1];
    planned.push({
      type: 'normal' as const,
      weightKg: src?.weightKg ?? 0,
      reps: src?.reps ?? reps ?? 8,
    });
  }
  return planned;
}

async function insertSlot(
  sessionId: string,
  sortOrder: number,
  item: {
    exerciseId: string;
    restSec: number;
    reps?: number | null;
    supersetGroup?: string | null;
    targetSets: number;
  },
): Promise<string> {
  const db = getDb();
  const slotId = newId();
  await db.insert(sessionExercises).values({
    id: slotId,
    sessionId,
    exerciseId: item.exerciseId,
    sortOrder,
    restSec: item.restSec,
    repMin: item.reps ?? null,
    repMax: item.reps ?? null,
    supersetGroup: item.supersetGroup ?? null,
  });
  const planned = await plannedSets(item.exerciseId, item.targetSets, item.reps ?? null);
  if (planned.length) {
    await db.insert(setLogs).values(
      planned.map((p, i) => ({
        id: newId(),
        sessionId,
        sessionExerciseId: slotId,
        exerciseId: item.exerciseId,
        setIndex: i,
        type: p.type,
        weightKg: p.weightKg,
        reps: p.reps,
        completedAt: null,
        isPr: false,
      })),
    );
  }
  return slotId;
}

export async function startSession(opts: {
  routineId?: string;
  name: string;
  defaultRestSec: number;
  now?: number;
}): Promise<string> {
  const db = getDb();
  const id = newId();
  const routine = opts.routineId ? await getRoutine(opts.routineId) : undefined;
  await db.insert(sessions).values({
    id,
    routineId: routine?.id ?? null,
    name: routine?.name ?? opts.name,
    startedAt: opts.now ?? Date.now(),
    endedAt: null,
  });
  if (routine) {
    for (const [i, item] of routine.items.entries()) {
      await insertSlot(id, i, item);
    }
  }
  return id;
}

export async function addExerciseToSession(
  sessionId: string,
  exerciseId: string,
  opts: { restSec: number; sets?: number; reps?: number },
): Promise<string> {
  const db = getDb();
  const [{ m }] = await db
    .select({ m: sql<number>`coalesce(max(${sessionExercises.sortOrder}), -1)` })
    .from(sessionExercises)
    .where(eq(sessionExercises.sessionId, sessionId));
  return insertSlot(sessionId, Number(m) + 1, {
    exerciseId,
    restSec: opts.restSec,
    targetSets: opts.sets ?? 3,
    reps: opts.reps ?? null,
  });
}

export async function removeSlot(slotId: string): Promise<void> {
  await getDb().delete(sessionExercises).where(eq(sessionExercises.id, slotId));
}

export async function setSlotSuperset(slotId: string, group: string | null): Promise<void> {
  await getDb()
    .update(sessionExercises)
    .set({ supersetGroup: group })
    .where(eq(sessionExercises.id, slotId));
}

export async function getSessionDetail(sessionId: string): Promise<SessionDetail | undefined> {
  const db = getDb();
  const [s] = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  if (!s) {
    return undefined;
  }
  const slots = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.sessionId, sessionId))
    .orderBy(asc(sessionExercises.sortOrder));
  const exRows = slots.length
    ? await db
        .select()
        .from(exercises)
        .where(
          inArray(
            exercises.id,
            slots.map(x => x.exerciseId),
          ),
        )
    : [];
  const sets = await db
    .select()
    .from(setLogs)
    .where(eq(setLogs.sessionId, sessionId))
    .orderBy(asc(setLogs.setIndex));
  const exById = new Map(exRows.map(e => [e.id, e]));
  return {
    ...s,
    slots: slots
      .filter(slot => exById.has(slot.exerciseId))
      .map(slot => ({
        ...slot,
        exercise: exById.get(slot.exerciseId)!,
        sets: sets.filter(x => x.sessionExerciseId === slot.id),
      })),
  };
}

export async function addSet(slotId: string): Promise<string> {
  const db = getDb();
  const [slot] = await db
    .select()
    .from(sessionExercises)
    .where(eq(sessionExercises.id, slotId))
    .limit(1);
  if (!slot) {
    throw new Error('Slot not found');
  }
  const existing = await db
    .select()
    .from(setLogs)
    .where(eq(setLogs.sessionExerciseId, slotId))
    .orderBy(asc(setLogs.setIndex));
  const prev = existing[existing.length - 1];
  const id = newId();
  await db.insert(setLogs).values({
    id,
    sessionId: slot.sessionId,
    sessionExerciseId: slotId,
    exerciseId: slot.exerciseId,
    setIndex: prev ? prev.setIndex + 1 : 0,
    type: 'normal',
    weightKg: prev?.weightKg ?? 0,
    reps: prev?.reps ?? slot.repMin ?? 8,
    completedAt: null,
    isPr: false,
  });
  return id;
}

export async function updateSet(
  setId: string,
  patch: Partial<Pick<SetLogRow, 'type' | 'weightKg' | 'reps' | 'rpe'>>,
): Promise<void> {
  await getDb().update(setLogs).set(patch).where(eq(setLogs.id, setId));
}

export async function deleteSet(setId: string): Promise<void> {
  await getDb().delete(setLogs).where(eq(setLogs.id, setId));
}

async function historyForExercise(exerciseId: string, excludeSetId?: string): Promise<SetLogRow[]> {
  const conditions = [eq(setLogs.exerciseId, exerciseId), isNotNull(setLogs.completedAt)];
  if (excludeSetId) {
    conditions.push(ne(setLogs.id, excludeSetId));
  }
  return getDb()
    .select()
    .from(setLogs)
    .where(and(...conditions))
    .orderBy(asc(setLogs.completedAt));
}

/** Ticks a set, checking it against every earlier set of the exercise for a record. */
export async function completeSet(
  setId: string,
  values: Pick<SetLogRow, 'type' | 'weightKg' | 'reps'> & { rpe?: number | null },
  now = Date.now(),
): Promise<PrResult> {
  const db = getDb();
  const [row] = await db.select().from(setLogs).where(eq(setLogs.id, setId)).limit(1);
  if (!row) {
    throw new Error('Set not found');
  }
  const history = await historyForExercise(row.exerciseId, setId);
  const result = detectPr(buildSnapshot(history), values);
  await db
    .update(setLogs)
    .set({
      type: values.type,
      weightKg: values.weightKg,
      reps: values.reps,
      rpe: values.rpe ?? null,
      completedAt: now,
      isPr: result.isPr,
    })
    .where(eq(setLogs.id, setId));
  return result;
}

export async function uncompleteSet(setId: string): Promise<void> {
  await getDb()
    .update(setLogs)
    .set({ completedAt: null, isPr: false })
    .where(eq(setLogs.id, setId));
}

/** Re-flags PRs for an exercise in time order (after editing past sessions). */
export async function recomputePrFlags(exerciseId: string): Promise<void> {
  const db = getDb();
  const history = await historyForExercise(exerciseId);
  const snapshot = buildSnapshot([]);
  for (const s of history) {
    const isPr = detectPr(snapshot, s).isPr;
    applyToSnapshot(snapshot, s);
    if (isPr !== s.isPr) {
      await db.update(setLogs).set({ isPr }).where(eq(setLogs.id, s.id));
    }
  }
}

export async function summaryFor(
  sessionId: string,
  endedAt?: number,
): Promise<SessionSummary | undefined> {
  const detail = await getSessionDetail(sessionId);
  if (!detail) {
    return undefined;
  }
  const sets = detail.slots.flatMap(s => s.sets);
  const exById = Object.fromEntries(detail.slots.map(s => [s.exercise.id, s.exercise]));
  return summarizeSession(
    detail.startedAt,
    endedAt ?? detail.endedAt ?? Date.now(),
    sets.map(s => ({ ...s, completed: s.completedAt !== null })),
    exById,
  );
}

/** Ends the session. Unticked sets are dropped, and so are exercises left with no sets. */
export async function finishSession(
  sessionId: string,
  now = Date.now(),
): Promise<SessionSummary | undefined> {
  const db = getDb();
  await db
    .delete(setLogs)
    .where(and(eq(setLogs.sessionId, sessionId), isNull(setLogs.completedAt)));
  await db
    .delete(sessionExercises)
    .where(
      and(
        eq(sessionExercises.sessionId, sessionId),
        sql`not exists (select 1 from ${setLogs} where ${setLogs.sessionExerciseId} = ${sessionExercises.id})`,
      ),
    );
  await db.update(sessions).set({ endedAt: now }).where(eq(sessions.id, sessionId));
  return summaryFor(sessionId, now);
}

export async function discardSession(sessionId: string): Promise<void> {
  await getDb().delete(sessions).where(eq(sessions.id, sessionId));
}

export async function updateSessionMeta(
  sessionId: string,
  patch: Partial<Pick<SessionRow, 'name' | 'notes' | 'startedAt' | 'endedAt' | 'bodyWeightKg'>>,
): Promise<void> {
  await getDb().update(sessions).set(patch).where(eq(sessions.id, sessionId));
}

export type SessionListItem = SessionRow & {
  workingSets: number;
  volumeKg: number;
  prCount: number;
  exerciseCount: number;
};

/** Finished sessions, newest first, optionally limited to a time window. */
export async function listSessions(
  opts: { from?: number; to?: number } = {},
): Promise<SessionListItem[]> {
  const db = getDb();
  const conditions = [isNotNull(sessions.endedAt)];
  if (opts.from !== undefined) {
    conditions.push(gte(sessions.startedAt, opts.from));
  }
  if (opts.to !== undefined) {
    conditions.push(lt(sessions.startedAt, opts.to));
  }
  const rows = await db
    .select({
      session: sessions,
      workingSets: sql<number>`coalesce(sum(case when ${setLogs.type} != 'warmup' and ${setLogs.completedAt} is not null then 1 else 0 end), 0)`,
      volumeKg: sql<number>`coalesce(sum(case when ${setLogs.type} != 'warmup' and ${setLogs.completedAt} is not null then ${setLogs.weightKg} * ${setLogs.reps} else 0 end), 0)`,
      prCount: sql<number>`coalesce(sum(case when ${setLogs.isPr} = 1 then 1 else 0 end), 0)`,
      exerciseCount: sql<number>`count(distinct ${setLogs.exerciseId})`,
    })
    .from(sessions)
    .leftJoin(setLogs, eq(setLogs.sessionId, sessions.id))
    .where(and(...conditions))
    .groupBy(sessions.id)
    .orderBy(desc(sessions.startedAt));
  return rows.map(r => ({
    ...r.session,
    workingSets: Number(r.workingSets),
    volumeKg: Number(r.volumeKg),
    prCount: Number(r.prCount),
    exerciseCount: Number(r.exerciseCount),
  }));
}
