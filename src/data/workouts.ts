import { exerciseById, type Exercise, type Level } from './exercises';

export type WorkoutType =
  | 'full'
  | 'upper'
  | 'legs'
  | 'push'
  | 'pull'
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'core';

export const TYPES: { id: WorkoutType; name: string }[] = [
  { id: 'full', name: 'Full body' },
  { id: 'upper', name: 'Upper body' },
  { id: 'legs', name: 'Legs' },
  { id: 'push', name: 'Push' },
  { id: 'pull', name: 'Pull' },
  { id: 'chest', name: 'Chest' },
  { id: 'back', name: 'Back' },
  { id: 'shoulders', name: 'Shoulders' },
  { id: 'arms', name: 'Arms' },
  { id: 'core', name: 'Core' },
];

export type Workout = {
  id: string;
  level: Level;
  type: WorkoutType;
  name: string;
  /** Rest between sets, when the level's usual rest does not suit it. */
  restSec?: number;
  /** Sets and reps, when they are not the level's usual ones. */
  sets?: number;
  reps?: number;
  /** For days without dumbbells. */
  noWeights?: true;
  exercises: string[];
};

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
    type: 'full',
    name: 'Full body A',
    exercises: ['squat', 'bench-press', 'one-arm-row', 'side-raise', 'biceps-curl', 'calf-raise'],
  },
  {
    id: 'beginner-b',
    level: 'beginner',
    type: 'full',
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
    type: 'full',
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
    type: 'full',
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
    type: 'full',
    name: 'Full body B',
    exercises: ['fly', 'step-up', 'pullover', 'rear-raise', 'concentration-curl', 'kickback'],
  },
  {
    id: 'intermediate-c',
    level: 'intermediate',
    type: 'full',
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
    type: 'push',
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
    type: 'legs',
    name: 'Legs A',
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
    type: 'pull',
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
    type: 'full',
    name: 'Full body A',
    exercises: ['clean', 'standing-press', 'split-squat', 'incline-row', 'burpee'],
  },
  {
    id: 'beginner-upper',
    level: 'beginner',
    type: 'upper',
    name: 'Upper body',
    exercises: [
      'bench-press',
      'one-arm-row',
      'seated-press',
      'side-raise',
      'biceps-curl',
      'overhead-extension',
    ],
  },
  {
    id: 'beginner-legs',
    level: 'beginner',
    type: 'legs',
    name: 'Legs A',
    exercises: ['goblet-squat', 'romanian-deadlift', 'squat', 'calf-raise'],
  },
  {
    id: 'beginner-push',
    level: 'beginner',
    type: 'push',
    name: 'Chest, shoulders, triceps',
    exercises: ['bench-press', 'seated-press', 'incline-press', 'side-raise', 'overhead-extension'],
  },
  {
    id: 'beginner-pull',
    level: 'beginner',
    type: 'pull',
    name: 'Back and biceps',
    exercises: ['one-arm-row', 'shrug', 'biceps-curl', 'hammer-curl'],
  },
  {
    id: 'beginner-chest',
    level: 'beginner',
    type: 'chest',
    name: 'Chest and triceps A',
    exercises: ['bench-press', 'incline-press', 'overhead-extension'],
  },
  {
    id: 'beginner-back',
    level: 'beginner',
    type: 'back',
    name: 'Back A',
    exercises: ['romanian-deadlift', 'one-arm-row', 'shrug'],
  },
  {
    id: 'beginner-shoulders',
    level: 'beginner',
    type: 'shoulders',
    name: 'Shoulders',
    exercises: ['seated-press', 'side-raise', 'shrug'],
  },
  {
    id: 'beginner-arms',
    level: 'beginner',
    type: 'arms',
    name: 'Arms A',
    exercises: ['biceps-curl', 'overhead-extension', 'hammer-curl', 'seated-curl'],
  },
  {
    id: 'intermediate-upper',
    level: 'intermediate',
    type: 'upper',
    name: 'Upper body',
    exercises: [
      'bench-press',
      'bent-over-row',
      'standing-press',
      'rear-raise',
      'incline-curl',
      'lying-extension',
    ],
  },
  {
    id: 'intermediate-legs',
    level: 'intermediate',
    type: 'legs',
    name: 'Legs A',
    exercises: ['goblet-squat', 'lunge', 'romanian-deadlift', 'step-up', 'calf-raise'],
  },
  {
    id: 'intermediate-push',
    level: 'intermediate',
    type: 'push',
    name: 'Chest, shoulders, triceps',
    exercises: [
      'decline-press',
      'arnold-press',
      'fly',
      'side-raise',
      'lying-extension',
      'kickback',
    ],
  },
  {
    id: 'intermediate-pull',
    level: 'intermediate',
    type: 'pull',
    name: 'Back and biceps',
    exercises: [
      'bent-over-row',
      'one-arm-row',
      'rear-raise',
      'shrug',
      'incline-curl',
      'hammer-curl',
    ],
  },
  {
    id: 'intermediate-chest',
    level: 'intermediate',
    type: 'chest',
    name: 'Chest A',
    exercises: ['bench-press', 'decline-press', 'fly', 'pullover'],
  },
  {
    id: 'intermediate-back',
    level: 'intermediate',
    type: 'back',
    name: 'Back A',
    exercises: ['bent-over-row', 'one-arm-row', 'pullover', 'shrug'],
  },
  {
    id: 'intermediate-shoulders',
    level: 'intermediate',
    type: 'shoulders',
    name: 'Shoulders A',
    exercises: ['standing-press', 'side-raise', 'front-raise', 'rear-raise'],
  },
  {
    id: 'intermediate-arms',
    level: 'intermediate',
    type: 'arms',
    name: 'Arms A',
    exercises: ['incline-curl', 'lying-extension', 'concentration-curl', 'kickback', 'wrist-curl'],
  },
  {
    id: 'advanced-upper',
    level: 'advanced',
    type: 'upper',
    name: 'Upper body',
    exercises: [
      'push-press',
      'decline-press',
      'incline-row',
      'incline-fly',
      'zottman-curl',
      'tate-press',
    ],
  },
  {
    id: 'advanced-chest',
    level: 'advanced',
    type: 'chest',
    name: 'Chest A',
    exercises: ['bench-press', 'incline-press', 'decline-fly', 'incline-fly', 'pullover'],
  },
  {
    id: 'advanced-back',
    level: 'advanced',
    type: 'back',
    name: 'Back A',
    exercises: ['incline-row', 'one-arm-row', 'pullover', 'incline-y-raise', 'shrug'],
  },
  {
    id: 'advanced-shoulders',
    level: 'advanced',
    type: 'shoulders',
    name: 'Shoulders A',
    exercises: ['push-press', 'arnold-press', 'side-raise', 'rear-raise', 'incline-y-raise'],
  },
  {
    id: 'advanced-arms',
    level: 'advanced',
    type: 'arms',
    name: 'Arms A',
    exercises: ['lying-extension', 'incline-curl', 'tate-press', 'zottman-curl', 'wrist-curl'],
  },
  {
    id: 'beginner-core',
    level: 'beginner',
    type: 'core',
    name: 'Core',
    restSec: 45,
    exercises: ['dead-bug', 'crunch', 'reverse-crunch', 'bird-dog', 'side-bend', 'plank'],
  },
  {
    id: 'intermediate-core',
    level: 'intermediate',
    type: 'core',
    name: 'Core',
    restSec: 45,
    exercises: [
      'leg-raise',
      'russian-twist',
      'bicycle-crunch',
      'mountain-climber',
      'side-plank',
      'suitcase-carry',
    ],
  },
  {
    id: 'advanced-core',
    level: 'advanced',
    type: 'core',
    name: 'Core',
    restSec: 45,
    exercises: ['decline-crunch', 'bench-leg-pull-in', 'russian-twist', 'v-up', 'side-plank'],
  },
  {
    id: 'beginner-legs-b',
    level: 'beginner',
    type: 'legs',
    name: 'Legs B',
    exercises: ['sumo-squat', 'floor-split-squat', 'glute-bridge', 'seated-calf-raise'],
  },
  {
    id: 'intermediate-legs-b',
    level: 'intermediate',
    type: 'legs',
    name: 'Legs B',
    exercises: ['front-squat', 'hip-thrust', 'side-lunge', 'single-leg-calf-raise'],
  },
  {
    id: 'advanced-legs-b',
    level: 'advanced',
    type: 'legs',
    name: 'Legs B',
    exercises: [
      'front-squat',
      'kickstand-deadlift',
      'hip-thrust',
      'side-lunge',
      'single-leg-calf-raise',
    ],
  },
  {
    id: 'beginner-arms-b',
    level: 'beginner',
    type: 'arms',
    name: 'Arms B',
    exercises: ['close-grip-press', 'cross-body-curl', 'overhead-extension', 'hammer-curl'],
  },
  {
    id: 'intermediate-arms-b',
    level: 'intermediate',
    type: 'arms',
    name: 'Arms B',
    exercises: [
      'bench-dip',
      'preacher-curl',
      'one-arm-extension',
      'reverse-curl',
      'reverse-wrist-curl',
    ],
  },
  {
    id: 'advanced-arms-b',
    level: 'advanced',
    type: 'arms',
    name: 'Arms B',
    exercises: [
      'close-grip-press',
      'spider-curl',
      'one-arm-extension',
      'reverse-curl',
      'reverse-wrist-curl',
    ],
  },
  {
    id: 'intermediate-shoulders-b',
    level: 'intermediate',
    type: 'shoulders',
    name: 'Shoulders B',
    exercises: [
      'one-arm-press',
      'pike-push-up',
      'upright-row',
      'supported-rear-raise',
      'external-rotation',
    ],
  },
  {
    id: 'advanced-shoulders-b',
    level: 'advanced',
    type: 'shoulders',
    name: 'Shoulders B',
    exercises: [
      'one-arm-press',
      'cuban-press',
      'incline-side-raise',
      'supported-rear-raise',
      'external-rotation',
    ],
  },
  {
    id: 'beginner-chest-b',
    level: 'beginner',
    type: 'chest',
    name: 'Chest and triceps B',
    exercises: ['push-up', 'floor-press', 'close-grip-press'],
  },
  {
    id: 'intermediate-chest-b',
    level: 'intermediate',
    type: 'chest',
    name: 'Chest B',
    exercises: ['one-arm-bench-press', 'incline-press', 'floor-press', 'push-up'],
  },
  {
    id: 'advanced-chest-b',
    level: 'advanced',
    type: 'chest',
    name: 'Chest B',
    exercises: ['one-arm-bench-press', 'decline-press', 'fly', 'feet-up-push-up'],
  },
  {
    id: 'beginner-back-b',
    level: 'beginner',
    type: 'back',
    name: 'Back B',
    exercises: ['deadlift', 'one-arm-row', 'superman'],
  },
  {
    id: 'intermediate-back-b',
    level: 'intermediate',
    type: 'back',
    name: 'Back B',
    exercises: ['deadlift', 'reverse-grip-row', 'pullover', 'superman'],
  },
  {
    id: 'advanced-back-b',
    level: 'advanced',
    type: 'back',
    name: 'Back B',
    exercises: ['renegade-row', 'deadlift', 'reverse-grip-row', 'incline-row', 'superman'],
  },
  {
    id: 'beginner-d',
    level: 'beginner',
    type: 'full',
    name: 'Full body D',
    exercises: ['deadlift', 'push-up', 'one-arm-row', 'glute-bridge', 'farmers-walk'],
  },
  {
    id: 'intermediate-d',
    level: 'intermediate',
    type: 'full',
    name: 'Full body D',
    exercises: [
      'thruster',
      'reverse-grip-row',
      'one-arm-bench-press',
      'dumbbell-swing',
      'farmers-walk',
    ],
  },
  {
    id: 'advanced-whole-b',
    level: 'advanced',
    type: 'full',
    name: 'Full body B',
    exercises: [
      'clean-and-press',
      'split-squat',
      'renegade-row',
      'feet-up-push-up',
      'dumbbell-swing',
    ],
  },
  {
    id: 'beginner-e',
    level: 'beginner',
    type: 'full',
    name: 'Full body E, no weights',
    noWeights: true,
    restSec: 60,
    exercises: [
      'bodyweight-reverse-lunge',
      'knee-push-up',
      'glute-bridge',
      'bird-dog',
      'fire-hydrant',
      'superman',
    ],
  },
  {
    id: 'intermediate-legs-c',
    level: 'intermediate',
    type: 'legs',
    name: 'Legs C',
    exercises: [
      'dumbbell-leg-extension',
      'dumbbell-leg-curl',
      'hip-thrust',
      'tibialis-raise',
      'single-leg-calf-raise',
    ],
  },
  {
    id: 'advanced-whole-c',
    level: 'advanced',
    type: 'full',
    name: 'Full body C',
    exercises: ['turkish-get-up', 'man-maker', 'windmill', 'suitcase-carry'],
  },
];

/** The workouts each level goes through in turn. */
const PLAN: Record<Level, string[]> = {
  beginner: ['beginner-a', 'beginner-b', 'beginner-c'],
  intermediate: ['intermediate-a', 'intermediate-b', 'intermediate-c'],
  advanced: ['advanced-push', 'advanced-legs', 'advanced-pull', 'advanced-whole'],
};

export const planFor = (level: Level): Workout[] => PLAN[level].map(workoutById);

export const workoutsFor = (level: Level, type?: WorkoutType): Workout[] =>
  WORKOUTS.filter(w => w.level === level && (type === undefined || w.type === type));

export function workoutById(id: string): Workout {
  const found = WORKOUTS.find(w => w.id === id);
  if (!found) {
    throw new Error(`Unknown workout: ${id}`);
  }
  return found;
}

export const setsFor = (workout: Workout): number => workout.sets ?? levelInfo(workout.level).sets;

export const restFor = (workout: Workout): number =>
  workout.restSec ?? levelInfo(workout.level).restSec;

/** The level's usual number, unless the exercise or the workout has its own. */
type Reps = Pick<Workout, 'level' | 'reps'>;

export const repsFor = (exercise: Exercise, { level, reps }: Reps): number =>
  exercise.reps ?? reps ?? levelInfo(level).reps;

/** "10 reps", "10 reps each leg" or "30 seconds". */
export function repsText(exercise: Exercise, workout: Reps): string {
  const reps = exercise.seconds
    ? `${exercise.seconds} seconds`
    : `${repsFor(exercise, workout)} reps`;
  return exercise.perSide ? `${reps} each ${exercise.perSide}` : reps;
}

export const setsText = (exercise: Exercise, workout: Workout): string =>
  `${setsFor(workout)} sets of ${repsText(exercise, workout)}`;

const SECONDS_PER_REP = 4;

/** One set of an exercise, both sides included. */
export function secondsOf(id: string, workout: Reps): number {
  const e = exerciseById(id);
  return (e.seconds ?? repsFor(e, workout) * SECONDS_PER_REP) * (e.perSide ? 2 : 1);
}

/** Lifting time plus rest. */
export const secondsFor = (workout: Workout): number =>
  workout.exercises.reduce(
    (sum, id) => sum + setsFor(workout) * (secondsOf(id, workout) + restFor(workout)),
    0,
  );

/** Rough length to the nearest 5 minutes. */
export const minutesFor = (workout: Workout): number => Math.round(secondsFor(workout) / 300) * 5;

/** The first exercise stands for the whole workout. */
export const coverFor = (workout: Workout): string => workout.exercises[0];

/** "5 exercises, about 35 min". */
export const lengthOf = (workout: Workout): string =>
  `${workout.exercises.length} exercises, about ${minutesFor(workout)} min`;
