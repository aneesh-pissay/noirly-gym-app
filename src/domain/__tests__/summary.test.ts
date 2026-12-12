import { exerciseSessionPoints, filterRange, summarizeSession, type SummarySet } from '../summary';
import { monthGrid, toDayKey, dayKeyToMs, DAY_MS } from '../dates';

const ex = {
  bench: { id: 'bench', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'frontDelts'] },
};
const set = (p: Partial<SummarySet>): SummarySet => ({
  exerciseId: 'bench',
  weightKg: 50,
  reps: 10,
  type: 'normal',
  isPr: false,
  completed: true,
  ...p,
});

describe('summarizeSession', () => {
  it('counts only completed, non-warm-up sets', () => {
    const s = summarizeSession(
      0,
      3_600_000,
      [
        set({ type: 'warmup', weightKg: 20 }),
        set({}),
        set({ isPr: true, weightKg: 60, reps: 8 }),
        set({ completed: false }),
      ],
      ex,
    );
    expect(s.workingSets).toBe(2);
    expect(s.volumeKg).toBe(50 * 10 + 60 * 8);
    expect(s.prCount).toBe(1);
    expect(s.durationMs).toBe(3_600_000);
    expect(s.regionSets.chest).toBe(2);
    expect(s.regionSets.triceps).toBe(1);
  });
});

describe('exerciseSessionPoints and filterRange', () => {
  it('builds one point per session, oldest first', () => {
    const pts = exerciseSessionPoints([
      { ...set({ weightKg: 60, reps: 5 }), sessionId: 'b', sessionStartedAt: 2000 },
      { ...set({ weightKg: 50, reps: 10 }), sessionId: 'a', sessionStartedAt: 1000 },
      { ...set({ weightKg: 55, reps: 10 }), sessionId: 'a', sessionStartedAt: 1000 },
    ]);
    expect(pts.map(p => p.sessionId)).toEqual(['a', 'b']);
    expect(pts[0].topWeightKg).toBe(55);
    expect(pts[0].volumeKg).toBe(1050);
  });

  it('keeps points inside the range', () => {
    const now = 400 * DAY_MS;
    const pts = [
      { date: now - 10 * DAY_MS },
      { date: now - 60 * DAY_MS },
      { date: now - 300 * DAY_MS },
    ];
    expect(filterRange(pts, '4w', now)).toHaveLength(1);
    expect(filterRange(pts, '3m', now)).toHaveLength(2);
    expect(filterRange(pts, 'all', now)).toHaveLength(3);
  });
});

describe('dates', () => {
  it('round-trips day keys', () => {
    expect(toDayKey(dayKeyToMs('2026-03-09'))).toBe('2026-03-09');
  });

  it('builds a Monday-first month grid', () => {
    const grid = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(grid[0][0]).toBeNull();
    expect(grid[0][1]).toBe('2026-12-01');
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
    expect(grid.every(w => w.length === 7)).toBe(true);
  });
});
