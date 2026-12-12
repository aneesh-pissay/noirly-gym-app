/**
 * Starter routines, built only from dumbbell and bench exercises that aren't
 * done on the floor. Slugs refer to @bryllim/workout-guide entries.
 */
export type StarterItem = {
  slug: string;
  sets: number;
  repMin: number;
  repMax: number;
  restSec: number;
  supersetGroup?: string;
};

export type StarterRoutine = { key: 'push' | 'pull' | 'legs' | 'fullBody'; items: StarterItem[] };

const compound = { sets: 3, repMin: 6, repMax: 10, restSec: 120 };
const accessory = { sets: 3, repMin: 10, repMax: 15, restSec: 75 };

export const STARTER_ROUTINES: StarterRoutine[] = [
  {
    key: 'push',
    items: [
      { slug: 'dumbbell-bench-press', ...compound },
      { slug: 'incline-dumbbell-press', ...compound },
      { slug: 'seated-dumbbell-press', ...compound },
      { slug: 'lateral-raise', ...accessory },
      { slug: 'dumbbell-overhead-tricep-extension', ...accessory, supersetGroup: 'A' },
      { slug: 'tricep-kickback', ...accessory, supersetGroup: 'A' },
    ],
  },
  {
    key: 'pull',
    items: [
      { slug: 'one-arm-dumbbell-row', ...compound },
      { slug: 'dumbbell-bent-over-row', ...compound },
      { slug: 'rear-delt-fly', ...accessory },
      { slug: 'dumbbell-shrug', ...accessory },
      { slug: 'incline-dumbbell-curl', ...accessory, supersetGroup: 'A' },
      { slug: 'hammer-curl', ...accessory, supersetGroup: 'A' },
    ],
  },
  {
    key: 'legs',
    items: [
      { slug: 'goblet-squat', ...compound },
      { slug: 'dumbbell-romanian-deadlift', ...compound },
      { slug: 'bulgarian-split-squat', ...accessory },
      { slug: 'step-up', ...accessory },
      { slug: 'dumbbell-hip-thrust', ...accessory },
    ],
  },
  {
    key: 'fullBody',
    items: [
      { slug: 'goblet-squat', ...compound },
      { slug: 'dumbbell-bench-press', ...compound },
      { slug: 'one-arm-dumbbell-row', ...compound },
      { slug: 'seated-dumbbell-press', ...accessory },
      { slug: 'dumbbell-romanian-deadlift', ...accessory },
      { slug: 'bicep-curl', ...accessory },
    ],
  },
];
