/**
 * Curated equipment facts for workout-guide exercises, keyed by slug.
 * The classifier in src/domain/classify.ts uses these first and falls back to name rules.
 *
 * - isFloor: the exercise is done lying, sitting or kneeling on the floor
 *   (the "My gym" preset hides these).
 * - benchType: which bench setting the exercise needs, if any.
 * - isUnilateral: one arm or one leg at a time.
 */
import type { BenchType } from '@/domain/classify';

export type ExerciseOverride = {
  isFloor?: boolean;
  benchType?: BenchType;
  isUnilateral?: boolean;
};

export const EXERCISE_OVERRIDES: Record<string, ExerciseOverride> = {
  // Dumbbell + bench staples (these drive the starter routines).
  'dumbbell-bench-press': { isFloor: false, benchType: 'flat' },
  'incline-dumbbell-press': { isFloor: false, benchType: 'incline' },
  'decline-dumbbell-press': { isFloor: false, benchType: 'decline' },
  'dumbbell-fly': { isFloor: false, benchType: 'flat' },
  'seated-dumbbell-press': { isFloor: false, benchType: 'upright' },
  'arnold-press': { isFloor: false, benchType: 'upright' },
  'standing-dumbbell-press': { isFloor: false, benchType: 'none' },
  'lateral-raise': { isFloor: false, benchType: 'none' },
  'front-raise': { isFloor: false, benchType: 'none' },
  'rear-delt-fly': { isFloor: false, benchType: 'none' },
  'bent-over-rear-delt-raise': { isFloor: false, benchType: 'none' },
  'one-arm-dumbbell-row': { isFloor: false, benchType: 'flat', isUnilateral: true },
  'dumbbell-bent-over-row': { isFloor: false, benchType: 'none' },
  'dumbbell-shrug': { isFloor: false, benchType: 'none' },
  'bicep-curl': { isFloor: false, benchType: 'none' },
  'hammer-curl': { isFloor: false, benchType: 'none' },
  'incline-dumbbell-curl': { isFloor: false, benchType: 'incline' },
  'spider-curl': { isFloor: false, benchType: 'incline' },
  'concentration-curl': { isFloor: false, benchType: 'flat', isUnilateral: true },
  'dumbbell-skull-crusher': { isFloor: false, benchType: 'flat' },
  'single-dumbbell-skullcrusher': { isFloor: false, benchType: 'flat' },
  'dumbbell-overhead-tricep-extension': { isFloor: false, benchType: 'none' },
  'single-arm-dumbbell-tricep-extension': { isFloor: false, benchType: 'none', isUnilateral: true },
  'tricep-kickback': { isFloor: false, benchType: 'none' },
  'goblet-squat': { isFloor: false, benchType: 'none' },
  'heel-elevated-goblet-squat': { isFloor: false, benchType: 'none' },
  'bulgarian-split-squat': { isFloor: false, benchType: 'flat', isUnilateral: true },
  'step-up': { isFloor: false, benchType: 'flat', isUnilateral: true },
  'dumbbell-romanian-deadlift': { isFloor: false, benchType: 'none' },
  'single-leg-romanian-deadlift': { isFloor: false, benchType: 'none', isUnilateral: true },
  'reverse-lunge': { isFloor: false, benchType: 'none', isUnilateral: true },
  'walking-lunge': { isFloor: false, benchType: 'none', isUnilateral: true },
  'split-squat': { isFloor: false, benchType: 'none', isUnilateral: true },
  'dumbbell-hip-thrust': { isFloor: false, benchType: 'flat' },
  'dumbbell-glute-bridge': { isFloor: true, benchType: 'none' },
  'weighted-russian-twist': { isFloor: true, benchType: 'none' },
  'dumbbell-side-bend': { isFloor: false, benchType: 'none' },
  'farmer-carry': { isFloor: false, benchType: 'none' },
  'wrist-extension': { isFloor: false, benchType: 'flat' },

  // Barbell / machine bench work.
  'bench-press': { isFloor: false, benchType: 'flat' },
  'incline-bench-press': { isFloor: false, benchType: 'incline' },
  'decline-bench-press': { isFloor: false, benchType: 'decline' },
  'close-grip-bench-press': { isFloor: false, benchType: 'flat' },
  'skull-crusher': { isFloor: false, benchType: 'flat' },
  'hip-thrust': { isFloor: false, benchType: 'flat' },
  'decline-sit-up': { isFloor: false, benchType: 'decline' },
  'bench-dip': { isFloor: false, benchType: 'flat' },

  // Floor work that the name rules would miss or get wrong.
  'incline-push-up': { isFloor: false, benchType: 'flat' },
  'wall-push-up': { isFloor: false, benchType: 'none' },
  'decline-push-up': { isFloor: true, benchType: 'flat' },
  'incline-cable-fly': { isFloor: false, benchType: 'incline' },
  'treadmill-incline-walk': { isFloor: false, benchType: 'none' },
  'nordic-hamstring-curl': { isFloor: true, benchType: 'none' },
  'ab-wheel': { isFloor: true, benchType: 'none' },
  'copenhagen-plank': { isFloor: true, benchType: 'flat', isUnilateral: true },
  'dragon-flag': { isFloor: false, benchType: 'flat' },
  'l-sit-hold': { isFloor: true, benchType: 'none' },
  'barbell-glute-bridge': { isFloor: true, benchType: 'none' },
};
