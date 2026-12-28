import { exerciseById, type Exercise, type Level } from './exercises';

export type Workout = { id: string; level: Level; name: string; exercises: string[] };

export type LevelInfo = {
  id: Level;
  name: string;
  /** Who it is for. */
  about: string;
  week: string;
  sets: number;
  reps: number;
  restSec: number;
};

export const LEVELS: LevelInfo[] = [
  {
    id: 'beginner',
    name: 'Beginner',
    about: 'New to weights, or back after a long break.',
    week: '3 days a week, with a rest day in between',
    sets: 3,
    reps: 10,
    restSec: 90,
  },
  {
    id: 'intermediate',
    name: 'Intermediate',
    about: 'You have trained regularly for six months or more.',
    week: '3 or 4 days a week',
    sets: 3,
    reps: 10,
    restSec: 75,
  },
  {
    id: 'advanced',
    name: 'Advanced',
    about: 'Two years or more, and steady on one leg.',
    week: '4 or 5 days a week',
    sets: 4,
    reps: 8,
    restSec: 90,
  },
];

export const levelInfo = (id: Level): LevelInfo => LEVELS.find(l => l.id === id)!;

export const WORKOUTS: Workout[] = [
  {
    id: 'beginner-a',
    level: 'beginner',
    name: 'Full body A',
    exercises: ['squat', 'bench-press', 'one-arm-row', 'side-raise', 'biceps-curl', 'calf-raise'],
  },
  {
    id: 'beginner-b',
    level: 'beginner',
    name: 'Full body B',
    exercises: [
      'seated-press',
      'romanian-deadlift',
      'incline-press',
      'shrug',
      'hammer-curl',
      'side-bend',
    ],
  },
  {
    id: 'beginner-c',
    level: 'beginner',
    name: 'Full body C',
    exercises: [
      'incline-press',
      'goblet-squat',
      'one-arm-row',
      'seated-curl',
      'overhead-extension',
      'side-bend',
    ],
  },
  {
    id: 'intermediate-a',
    level: 'intermediate',
    name: 'Full body A',
    exercises: [
      'decline-press',
      'lunge',
      'bent-over-row',
      'standing-press',
      'incline-curl',
      'lying-extension',
    ],
  },
  {
    id: 'intermediate-b',
    level: 'intermediate',
    name: 'Full body B',
    exercises: ['fly', 'step-up', 'pullover', 'rear-raise', 'concentration-curl', 'kickback'],
  },
  {
    id: 'intermediate-c',
    level: 'intermediate',
    name: 'Full body C',
    exercises: [
      'bench-press',
      'romanian-deadlift',
      'bent-over-row',
      'arnold-press',
      'front-raise',
      'wrist-curl',
    ],
  },
  {
    id: 'advanced-push',
    level: 'advanced',
    name: 'Chest, shoulders, triceps',
    exercises: [
      'push-press',
      'decline-press',
      'incline-fly',
      'decline-fly',
      'tate-press',
      'lying-extension',
    ],
  },
  {
    id: 'advanced-legs',
    level: 'advanced',
    name: 'Legs',
    exercises: [
      'squat',
      'split-squat',
      'single-leg-deadlift',
      'single-leg-squat',
      'lunge',
      'calf-raise',
    ],
  },
  {
    id: 'advanced-pull',
    level: 'advanced',
    name: 'Back and biceps',
    exercises: [
      'one-arm-snatch',
      'incline-row',
      'bent-over-row',
      'incline-y-raise',
      'incline-curl',
      'zottman-curl',
    ],
  },
  {
    id: 'advanced-whole',
    level: 'advanced',
    name: 'Whole body',
    exercises: ['clean', 'standing-press', 'split-squat', 'incline-row', 'burpee'],
  },
];

export const workoutsFor = (level: Level): Workout[] => WORKOUTS.filter(w => w.level === level);

export function workoutById(id: string): Workout {
  const found = WORKOUTS.find(w => w.id === id);
  if (!found) {
    throw new Error(`Unknown workout: ${id}`);
  }
  return found;
}

export const repsFor = (exercise: Exercise, level: Level): number =>
  exercise.reps ?? levelInfo(level).reps;

/** "10 reps" or "10 reps each leg". */
export function repsText(exercise: Exercise, level: Level): string {
  const reps = `${repsFor(exercise, level)} reps`;
  return exercise.perSide ? `${reps} each ${exercise.perSide}` : reps;
}

export const setsText = (exercise: Exercise, level: Level): string =>
  `${levelInfo(level).sets} sets of ${repsText(exercise, level)}`;

const SECONDS_PER_REP = 4;

/** Rough length to the nearest 5 minutes: lifting time plus rest. */
export function minutesFor(workout: Workout): number {
  const { sets, restSec } = levelInfo(workout.level);
  const seconds = workout.exercises.map(exerciseById).reduce((sum, e) => {
    const lifting = repsFor(e, workout.level) * SECONDS_PER_REP * (e.perSide ? 2 : 1);
    return sum + sets * (lifting + restSec);
  }, 0);
  return Math.round(seconds / 300) * 5;
}
