import { epley1RM } from './pr';
import { isMuscleRegion, sumRegionSets, type MuscleRegion } from './muscles';

export type SummarySet = {
  exerciseId: string;
  weightKg: number;
  reps: number;
  type: 'warmup' | 'normal' | 'drop' | 'failure';
  isPr: boolean;
  completed: boolean;
};

export type SummaryExercise = {
  id: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
};

export type SessionSummary = {
  durationMs: number;
  volumeKg: number;
  workingSets: number;
  prCount: number;
  regionSets: Partial<Record<MuscleRegion, number>>;
};

export const toRegions = (values: string[]): MuscleRegion[] => values.filter(isMuscleRegion);

/** Working sets: completed and not warm-up. */
export function workingSets<T extends SummarySet>(sets: T[]): T[] {
  return sets.filter(s => s.completed && s.type !== 'warmup');
}

export function setVolume(s: { weightKg: number; reps: number }): number {
  return s.weightKg * s.reps;
}

export function summarizeSession(
  startedAt: number,
  endedAt: number,
  sets: SummarySet[],
  exercisesById: Record<string, SummaryExercise>,
): SessionSummary {
  const work = workingSets(sets);
  const regionSets = sumRegionSets(
    work
      .map(s => exercisesById[s.exerciseId])
      .filter(Boolean)
      .map(e => ({
        primary: toRegions(e.primaryMuscles),
        secondary: toRegions(e.secondaryMuscles),
      })),
  );
  return {
    durationMs: Math.max(0, endedAt - startedAt),
    volumeKg: work.reduce((sum, s) => sum + setVolume(s), 0),
    workingSets: work.length,
    prCount: work.filter(s => s.isPr).length,
    regionSets,
  };
}

export type ExerciseSessionPoint = {
  sessionId: string;
  date: number;
  best1RM: number;
  topWeightKg: number;
  volumeKg: number;
};

/** Per-session stats for one exercise, oldest first. */
export function exerciseSessionPoints(
  sets: Array<SummarySet & { sessionId: string; sessionStartedAt: number }>,
): ExerciseSessionPoint[] {
  const bySession = new Map<string, ExerciseSessionPoint>();
  for (const s of workingSets(sets)) {
    const p = bySession.get(s.sessionId) ?? {
      sessionId: s.sessionId,
      date: s.sessionStartedAt,
      best1RM: 0,
      topWeightKg: 0,
      volumeKg: 0,
    };
    p.best1RM = Math.max(p.best1RM, epley1RM(s.weightKg, s.reps));
    p.topWeightKg = Math.max(p.topWeightKg, s.weightKg);
    p.volumeKg += setVolume(s);
    bySession.set(s.sessionId, p);
  }
  return [...bySession.values()].sort((a, b) => a.date - b.date);
}

export type ChartRange = '4w' | '3m' | '1y' | 'all';

const DAY = 24 * 60 * 60 * 1000;
export const RANGE_DAYS: Record<ChartRange, number | null> = {
  '4w': 28,
  '3m': 91,
  '1y': 365,
  all: null,
};

export function filterRange<T extends { date: number }>(
  points: T[],
  range: ChartRange,
  now = Date.now(),
): T[] {
  const days = RANGE_DAYS[range];
  if (days === null) {
    return points;
  }
  const from = now - days * DAY;
  return points.filter(p => p.date >= from);
}
