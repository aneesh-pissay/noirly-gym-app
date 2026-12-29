import type { Level } from './exercises';
import {
  levelInfo,
  restFor,
  secondsFor,
  secondsOf,
  setsFor,
  workoutsFor,
  type Workout,
  type WorkoutType,
} from './workouts';

export type Goal = 'muscle' | 'strength' | 'fitness';
export const GOALS: { id: Goal; name: string; about: string }[] = [
  { id: 'muscle', name: 'Build muscle', about: 'Medium weights and a medium number of reps.' },
  { id: 'strength', name: 'Get stronger', about: 'Heavier weights, fewer reps, longer rests.' },
  {
    id: 'fitness',
    name: 'Lose fat and get fitter',
    about: 'Lighter weights, more reps, short rests.',
  },
];

export const MINUTES = [20, 30, 45, 60];

export type Focus = Extract<WorkoutType, 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core'>;
export const FOCUSES: Focus[] = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core'];

/** Weights-free workouts are for days without dumbbells, so the plan does not pick them itself. */
export const planWorkouts = (level: Level, type: WorkoutType): Workout[] =>
  workoutsFor(level, type).filter(w => !w.noWeights);

const FEWEST = 2;
const USUAL_FEWEST = 4;
const MOST = 8;
const MOST_SETS = 5;

function dose(level: Level, goal: Goal): { reps?: number; restSec: number } {
  switch (goal) {
    case 'muscle':
      return { restSec: levelInfo(level).restSec };
    case 'strength':
      return { reps: level === 'beginner' ? 8 : 6, restSec: 120 };
    case 'fitness':
      return { reps: 15, restSec: 45 };
  }
}

/** The same workout with the goal's reps and rest, made shorter or longer to fill the time. */
export function fitWorkout(
  base: Workout,
  { goal, minutes, focus }: { goal: Goal; minutes: number; focus: Focus[] },
): Workout {
  const { reps, restSec } = dose(base.level, goal);
  const w: Workout = {
    ...base,
    reps,
    sets: setsFor(base),
    restSec: Math.min(restSec, base.restSec ?? restSec),
    exercises: [...base.exercises],
  };
  const siblings = planWorkouts(base.level, base.type);

  // Whole-body days get a second exercise for each body part to focus on.
  if (base.type === 'full') {
    focus.forEach(part => {
      const pool = [...new Set(planWorkouts(base.level, part).flatMap(x => x.exercises))];
      const extra = pool.filter(id => !w.exercises.includes(id));
      if (pool.length - extra.length < 2 && extra.length > 0) {
        const turn = Math.max(0, siblings.indexOf(base));
        w.exercises.splice(2, 0, extra[turn % extra.length]);
      }
    });
  }

  // Lengths are shown to the nearest 5 minutes: this is the longest that still reads as `minutes`.
  const limit = (minutes + 2) * 60;
  const sets = () => w.sets ?? 0;
  while (secondsFor(w) > limit) {
    if (w.exercises.length > USUAL_FEWEST) {
      w.exercises.pop();
    } else if (sets() > 2) {
      w.sets = sets() - 1;
    } else if (w.exercises.length > FEWEST) {
      w.exercises.pop();
    } else {
      break;
    }
  }
  // There are few shoulder exercises for beginners, so a long shoulder day goes on with arms.
  const spare = base.type === 'shoulders' ? planWorkouts(base.level, 'arms') : [];
  const more = [...siblings, ...spare]
    .flatMap(x => x.exercises)
    .filter(id => !w.exercises.includes(id));
  // Only a workout that kept its sets has room to grow.
  if (sets() === setsFor(base)) {
    for (const id of new Set(more)) {
      const longer = secondsFor(w) + sets() * (secondsOf(id, w) + restFor(w));
      if (w.exercises.length < MOST && longer <= limit) {
        w.exercises.push(id);
      }
    }
  }
  while (sets() < MOST_SETS && secondsFor({ ...w, sets: sets() + 1 }) <= limit) {
    w.sets = sets() + 1;
  }
  return w;
}
