import { create } from 'zustand';
import type { Level } from '@/data/exercises';
import { LEVELS, planFor } from '@/data/workouts';
import { getJson, setJson } from './kv';

const LEVEL = 'plan.level';
const NEXT = 'plan.next';

type Plan = {
  /** null until it is chosen on the first run. */
  level: Level | null;
  /** Position of the next workout, per level. */
  next: Partial<Record<Level, number>>;
  setLevel: (level: Level) => void;
  /** After a finished workout from the plan, puts the one after it up next. */
  finish: (level: Level, workoutId: string) => void;
};

const saved = getJson<Level | null>(LEVEL, null);

export const usePlan = create<Plan>((set, get) => ({
  level: LEVELS.some(l => l.id === saved) ? saved : null,
  next: getJson(NEXT, {}),
  setLevel: level => {
    setJson(LEVEL, level);
    set({ level });
  },
  finish: (level, workoutId) => {
    const plan = planFor(level);
    const done = plan.findIndex(w => w.id === workoutId);
    if (done < 0) {
      return;
    }
    const next = { ...get().next, [level]: (done + 1) % plan.length };
    setJson(NEXT, next);
    set({ next });
  },
}));
