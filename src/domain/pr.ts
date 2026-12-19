/**
 * Personal-record helpers. Pure functions, no I/O.
 */

/** Rep counts shown on the PR board. */
export const PR_REP_TARGETS = [1, 3, 5, 8, 10, 12] as const;

/** Estimated one-rep max with the Epley formula: w × (1 + reps / 30). */
export function epley1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) {
    return 0;
  }
  if (reps === 1) {
    return weightKg;
  }
  return weightKg * (1 + reps / 30);
}

export type SetLike = {
  weightKg: number;
  reps: number;
  type?: 'warmup' | 'normal' | 'drop' | 'failure';
};

export type PrSnapshot = {
  /** Best estimated 1RM seen so far. */
  best1RM: number;
  /** Heaviest weight lifted for at least N reps, keyed by exact rep count. */
  bestWeightAtReps: Record<number, number>;
};

export const emptySnapshot = (): PrSnapshot => ({
  best1RM: 0,
  bestWeightAtReps: {},
});

/** Warm-up sets never count toward records. */
export function countsForRecords(set: SetLike): boolean {
  return set.type !== 'warmup' && set.weightKg > 0 && set.reps > 0;
}

/** Builds a snapshot from historical sets. */
export function buildSnapshot(sets: SetLike[]): PrSnapshot {
  const snap = emptySnapshot();
  for (const s of sets) {
    applyToSnapshot(snap, s);
  }
  return snap;
}

export type PrResult = {
  isPr: boolean;
  /** Which kinds of record the set broke. */
  kinds: Array<'e1rm' | 'repMax'>;
  e1rm: number;
};

const EPS = 1e-9;

/**
 * Checks whether a set beats the snapshot: a higher estimated 1RM, or more weight
 * than any earlier set with at least as many reps (strictly greater), without mutating it.
 * A first-ever set for an exercise counts as a PR.
 */
export function detectPr(snapshot: PrSnapshot, set: SetLike): PrResult {
  const e1rm = epley1RM(set.weightKg, set.reps);
  if (!countsForRecords(set)) {
    return { isPr: false, kinds: [], e1rm };
  }
  const kinds: PrResult['kinds'] = [];
  if (e1rm > snapshot.best1RM + EPS) {
    kinds.push('e1rm');
  }
  // A rep record means nobody has lifted this much for this many reps or more.
  const prevAtReps = bestWeightForAtLeast(snapshot, set.reps) ?? 0;
  if (set.weightKg > prevAtReps + EPS) {
    kinds.push('repMax');
  }
  return { isPr: kinds.length > 0, kinds, e1rm };
}

/** Mutates the snapshot with a set (call after detectPr when the set is completed). */
export function applyToSnapshot(snapshot: PrSnapshot, set: SetLike): void {
  if (!countsForRecords(set)) {
    return;
  }
  snapshot.best1RM = Math.max(snapshot.best1RM, epley1RM(set.weightKg, set.reps));
  const prev = snapshot.bestWeightAtReps[set.reps] ?? 0;
  snapshot.bestWeightAtReps[set.reps] = Math.max(prev, set.weightKg);
}

/**
 * Best weight lifted for at least `reps` repetitions (a 5-rep set at 100 kg also
 * counts as a 3-rep best of 100 kg). Used by the PR board.
 */
export function bestWeightForAtLeast(snapshot: PrSnapshot, reps: number): number | undefined {
  let best: number | undefined;
  for (const [r, w] of Object.entries(snapshot.bestWeightAtReps)) {
    if (Number(r) >= reps && (best === undefined || w > best)) {
      best = w;
    }
  }
  return best;
}
