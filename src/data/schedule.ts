import { addDays, daysBetween, weekdayOf, type DateKey } from './dates';
import type { Level } from './exercises';
import { fitWorkout, planWorkouts, type Focus, type Goal } from './fit';
import { minutesFor, workoutById, type Workout, type WorkoutType } from './workouts';

export type Answers = {
  level: Level;
  /** Training days; 0 is Monday. */
  days: number[];
  minutes: number;
  goal: Goal;
  /** Up to two. */
  focus: Focus[];
  /** Minutes after midnight, or null for no reminders. */
  remindAt: number | null;
};

/** What the person set for one day: 'rest', 'plan' (train on a rest day) or a workout id. */
export type Change = string;
export const REST = 'rest';
export const TRAIN = 'plan';

export type Plan = {
  answers: Answers;
  /** Days before this are only history. */
  since: DateKey;
  /** How many workouts of the plan are done: the next one in line is at this place. */
  position: number;
  changes: Record<DateKey, Change>;
};

/** Finished workouts by day. */
export type History = Record<DateKey, string[]>;

export type Day = {
  date: DateKey;
  kind: 'done' | 'missed' | 'training' | 'rest' | 'none';
  workouts: string[];
};

export const MOST_FOCUS = 2;

export const startAnswers = (level: Level): Answers => ({
  level,
  days: { beginner: [0, 2, 4], intermediate: [0, 2, 4], advanced: [0, 1, 3, 4] }[level],
  minutes: 45,
  goal: 'muscle',
  focus: [],
  remindAt: null,
});

// ---- which workouts, in which order

/** The kinds of workout in one round of the plan, by training days a week. */
function roundTypes(days: number, focus: Focus[], round: number): WorkoutType[] {
  const one = focus[round % Math.max(1, focus.length)];
  const both = focus.length > 1;
  switch (days) {
    case 1:
      return ['full'];
    case 2:
      return ['full', 'full'];
    case 3:
      return ['full', 'full', one ?? 'full'];
    case 4:
      return ['push', 'legs', 'pull', one ?? 'full'];
    case 5:
      return ['push', 'legs', 'pull', both ? focus[0] : 'upper', both ? focus[1] : one ?? 'legs'];
  }
  const six: WorkoutType[] = one
    ? ['push', 'pull', 'legs', 'upper', both ? focus[0] : 'legs', both ? focus[1] : one]
    : ['push', 'pull', 'legs', 'push', 'pull', 'legs'];
  return days === 6 ? six : [...six, 'core'];
}

const PARTS: Record<WorkoutType, string[]> = {
  full: ['chest', 'back', 'shoulders', 'arms', 'legs'],
  upper: ['chest', 'back', 'shoulders', 'arms'],
  push: ['chest', 'shoulders', 'arms'],
  pull: ['back', 'arms'],
  chest: ['chest'],
  back: ['back'],
  shoulders: ['shoulders'],
  arms: ['arms'],
  legs: ['legs'],
  core: ['core'],
};
/** Arms count half: every push and pull trains them a little anyway. */
const shared = (a: WorkoutType, b: WorkoutType) =>
  PARTS[a].filter(p => PARTS[b].includes(p)).reduce((sum, p) => sum + (p === 'arms' ? 1 : 2), 0);

const orders = new Map<string, WorkoutType[]>();

/** Puts them so that the same body parts come up on neighbouring days as little as possible. */
export function spread(types: WorkoutType[]): WorkoutType[] {
  const key = types.join();
  const known = orders.get(key);
  if (known) {
    return known;
  }
  let best = types;
  let least = Infinity;
  const search = (done: WorkoutType[], left: WorkoutType[], cost: number) => {
    if (cost >= least) {
      return;
    }
    if (left.length === 0) {
      const total = cost + shared(done[done.length - 1], done[0]);
      if (total < least) {
        least = total;
        best = done;
      }
      return;
    }
    left.forEach((t, i) => {
      if (left.indexOf(t) === i) {
        const step = done.length > 0 ? shared(done[done.length - 1], t) : 0;
        search([...done, t], [...left.slice(0, i), ...left.slice(i + 1)], cost + step);
      }
    });
  };
  search([], types, 0);
  orders.set(key, best);
  return best;
}

/** The plan's workouts from the first one on; each kind goes through its own workouts in turn. */
export function lineUp({ level, days, focus }: Answers, count: number): string[] {
  const line: string[] = [];
  const turns: Partial<Record<WorkoutType, number>> = {};
  for (let round = 0; line.length < count; round++) {
    spread(roundTypes(days.length, focus, round)).forEach(type => {
      const choices = planWorkouts(level, type);
      const turn = turns[type] ?? 0;
      line.push(choices[turn % choices.length].id);
      turns[type] = turn + 1;
    });
  }
  return line.slice(0, count);
}

// ---- which day

const isTraining = (plan: Plan, date: DateKey): boolean => {
  const change = plan.changes[date];
  return change ? change !== REST : plan.answers.days.includes(weekdayOf(date));
};

const picked = (plan: Plan, date: DateKey): string | null => {
  const change = plan.changes[date];
  return change && change !== REST && change !== TRAIN ? change : null;
};

/** Workouts picked for a day that then went by without them, until they are done on a later day. */
function leftOver(plan: Plan, history: History, today: DateKey): string[] {
  const missed = new Map<string, DateKey>();
  Object.keys(plan.changes)
    .filter(date => date >= plan.since && date < today && !history[date])
    .sort()
    .forEach(date => {
      const id = picked(plan, date);
      if (id) {
        missed.set(id, date);
      }
    });
  return [...missed]
    .filter(([id, date]) => !Object.keys(history).some(d => d > date && history[d].includes(id)))
    .map(([id]) => id);
}

/**
 * Every day from `from` to `to`. Training days take the next workout in line, so a missed workout
 * moves to the next training day and the rest shift along.
 */
export function daysOf(
  plan: Plan,
  history: History,
  today: DateKey,
  from: DateKey,
  to: DateKey,
): Day[] {
  const coming: Record<DateKey, string> = {};
  const ahead = to >= today ? daysBetween(today, to) : [];
  const line = [
    ...leftOver(plan, history, today),
    ...lineUp(plan.answers, plan.position + ahead.length).slice(plan.position),
  ];
  ahead.forEach(date => {
    if (!history[date] && isTraining(plan, date)) {
      coming[date] = picked(plan, date) ?? (line.shift() as string);
    }
  });
  return daysBetween(from, to).map(date => {
    if (history[date]) {
      return { date, kind: 'done', workouts: history[date] };
    }
    if (coming[date]) {
      return { date, kind: 'training', workouts: [coming[date]] };
    }
    if (date < plan.since) {
      return { date, kind: 'none', workouts: [] };
    }
    return { date, kind: date < today && isTraining(plan, date) ? 'missed' : 'rest', workouts: [] };
  });
}

export const planWorkout = (id: string, answers: Answers): Workout =>
  fitWorkout(workoutById(id), answers);

/** Moves the plan on if this was the workout next in line. */
export const afterFinishing = (plan: Plan, id: string): Plan =>
  lineUp(plan.answers, plan.position + 1)[plan.position] === id
    ? { ...plan, position: plan.position + 1 }
    : plan;

/** New answers. The order starts over only if it is a different one. */
export function withAnswers(plan: Plan | null, answers: Answers, today: DateKey): Plan {
  const old = plan?.answers;
  const sameOrder =
    old?.level === answers.level &&
    old.days.length === answers.days.length &&
    old.focus.join() === answers.focus.join();
  const sameDays = old?.days.join() === answers.days.join();
  return {
    answers,
    since: plan && sameDays ? plan.since : today,
    position: plan && sameOrder ? plan.position : 0,
    changes: plan?.changes ?? {},
  };
}

export type Reminder = { at: string; title: string; text: string };

const REMIND_DAYS = 56;

/**
 * One for each training day ahead. The phone shows them without opening the app, so each one names
 * the workout that will be next if nothing is done before it.
 */
export function remindersFor(plan: Plan | null, history: History, today: DateKey): Reminder[] {
  const minutes = plan?.answers.remindAt ?? null;
  if (!plan || minutes === null) {
    return [];
  }
  const time = [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, '0'));
  return daysBetween(today, addDays(today, REMIND_DAYS)).flatMap(date => {
    const [day] = daysOf(plan, history, date, date, date);
    if (day.kind !== 'training') {
      return [];
    }
    const workout = planWorkout(day.workouts[0], plan.answers);
    return {
      at: `${date}T${time.join(':')}`,
      title: 'Time to train',
      text: `${workout.name}, about ${minutesFor(workout)} minutes`,
    };
  });
}
