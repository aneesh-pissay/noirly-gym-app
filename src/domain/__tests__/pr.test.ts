import { bestWeightForAtLeast, buildSnapshot, detectPr, emptySnapshot, epley1RM } from '../pr';

describe('epley1RM', () => {
  it('uses w × (1 + reps/30)', () => {
    expect(epley1RM(100, 5)).toBeCloseTo(116.667, 3);
    expect(epley1RM(60, 10)).toBeCloseTo(80, 6);
  });
  it('returns the weight itself for a single', () => {
    expect(epley1RM(140, 1)).toBe(140);
  });
  it('returns 0 for empty sets', () => {
    expect(epley1RM(0, 10)).toBe(0);
    expect(epley1RM(50, 0)).toBe(0);
  });
});

describe('detectPr', () => {
  it('treats the first working set as a record', () => {
    const r = detectPr(emptySnapshot(), { weightKg: 20, reps: 10 });
    expect(r.isPr).toBe(true);
    expect(r.kinds).toEqual(['e1rm', 'repMax']);
  });

  it('flags a heavier weight at the same reps', () => {
    const snap = buildSnapshot([{ weightKg: 20, reps: 10 }]);
    expect(detectPr(snap, { weightKg: 22.5, reps: 10 }).kinds).toContain('repMax');
  });

  it('flags a better e1RM from more reps at the same weight', () => {
    const snap = buildSnapshot([{ weightKg: 20, reps: 10 }]);
    const r = detectPr(snap, { weightKg: 20, reps: 12 });
    expect(r.kinds).toContain('e1rm');
  });

  it('flags a rep-count best even when e1RM is lower', () => {
    const snap = buildSnapshot([{ weightKg: 20, reps: 12 }]);
    const r = detectPr(snap, { weightKg: 26, reps: 1 });
    expect(r.kinds).toEqual(['repMax']);
  });

  it('does not flag fewer reps at a weight already lifted for more', () => {
    const snap = buildSnapshot([{ weightKg: 20, reps: 10 }]);
    expect(detectPr(snap, { weightKg: 20, reps: 9 }).isPr).toBe(false);
  });

  it('does not flag equal performance', () => {
    const snap = buildSnapshot([{ weightKg: 20, reps: 10 }]);
    expect(detectPr(snap, { weightKg: 20, reps: 10 }).isPr).toBe(false);
  });

  it('ignores warm-up sets both as history and as candidates', () => {
    const snap = buildSnapshot([{ weightKg: 100, reps: 10, type: 'warmup' }]);
    expect(snap.best1RM).toBe(0);
    expect(detectPr(snap, { weightKg: 200, reps: 1, type: 'warmup' }).isPr).toBe(false);
  });
});

describe('bestWeightForAtLeast', () => {
  it('counts heavier sets with more reps', () => {
    const snap = buildSnapshot([
      { weightKg: 100, reps: 5 },
      { weightKg: 90, reps: 8 },
      { weightKg: 105, reps: 1 },
    ]);
    expect(bestWeightForAtLeast(snap, 3)).toBe(100);
    expect(bestWeightForAtLeast(snap, 8)).toBe(90);
    expect(bestWeightForAtLeast(snap, 1)).toBe(105);
    expect(bestWeightForAtLeast(snap, 10)).toBeUndefined();
  });
});
