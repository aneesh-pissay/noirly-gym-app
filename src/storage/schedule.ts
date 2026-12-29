import { create } from 'zustand';
import { keyOf, type DateKey } from '@/data/dates';
import {
  afterFinishing,
  withAnswers,
  type Answers,
  type Change,
  type History,
  type Plan,
} from '@/data/schedule';
import { getJson, setJson } from './kv';

const PLAN = 'schedule.plan';
const HISTORY = 'schedule.history';

type Schedule = {
  /** null until the questions are answered. */
  plan: Plan | null;
  history: History;
  save: (answers: Answers) => void;
  /** null puts the day back to what the plan says. */
  changeDay: (date: DateKey, change: Change | null) => void;
  finish: (workoutId: string) => void;
  /** Finished workouts stay. */
  remove: () => void;
};

export const useSchedule = create<Schedule>((set, get) => {
  const setPlan = (plan: Plan | null) => {
    setJson(PLAN, plan);
    set({ plan });
  };
  return {
    plan: getJson<Plan | null>(PLAN, null),
    history: getJson<History>(HISTORY, {}),
    save: answers => setPlan(withAnswers(get().plan, answers, keyOf(new Date()))),
    changeDay: (date, change) => {
      const { plan } = get();
      if (plan) {
        const { [date]: _old, ...changes } = plan.changes;
        setPlan({ ...plan, changes: change ? { ...changes, [date]: change } : changes });
      }
    },
    finish: id => {
      const { plan, history } = get();
      const today = keyOf(new Date());
      const next = { ...history, [today]: [...(history[today] ?? []), id] };
      setJson(HISTORY, next);
      set({ history: next });
      if (plan) {
        setPlan(afterFinishing(plan, id));
      }
    },
    remove: () => setPlan(null),
  };
});
