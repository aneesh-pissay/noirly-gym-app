/**
 * Works out isFloor / benchType / isUnilateral for a catalog exercise.
 * Order: curated override → name rules. Results from name rules that touch an
 * uncertain keyword are flagged "ambiguous" and listed in docs/floor-review.md.
 */
import { EXERCISE_OVERRIDES } from '@/data/exercise-overrides';

export type BenchType = 'none' | 'flat' | 'incline' | 'decline' | 'upright';

export type Classification = {
  isFloor: boolean;
  benchType: BenchType;
  isUnilateral: boolean;
  source: 'override' | 'rule';
  ambiguous: boolean;
};

const FLOOR_KEYWORDS = [
  'push-up',
  'plank',
  'crunch',
  'sit-up',
  'glute-bridge',
  'dead-bug',
  'bird-dog',
  'superman',
  'leg-raise',
  'hollow',
  'v-up',
  'flutter-kick',
  'toe-touch',
  'heel-tap',
  'russian-twist',
  'clamshell',
  'fire-hydrant',
  'donkey-kick',
  'frog-pump',
  'side-lying',
  'hamstring-walkout',
  'mountain-climber',
  'bear-',
  'crab-walk',
  'inchworm',
  'knee-tuck',
  'burpee',
  'sprawl',
  'squat-thrust',
  'prone-',
  'snow-angel',
  'cat-cow',
  'childs-pose',
  'worlds-greatest',
  'kneeling',
  'butterfly-stretch',
  'forward-fold',
  'towel-hamstring-curl',
  'stability-ball-hamstring-curl',
];

/** Keywords where the floor answer depends on how the user does it. */
const AMBIGUOUS_KEYWORDS = [
  'hamstring-stretch',
  'banded-kickback',
  'hip-thrust',
  'tricep-kickback',
  'overhead-tricep-extension',
  'seated-',
  'l-sit',
];

const UNILATERAL_KEYWORDS = [
  'one-arm',
  'single-arm',
  'single-leg',
  'single-',
  'bulgarian',
  'split-squat',
  'lunge',
  'step-up',
  'step-down',
  'pistol',
  'concentration',
  'archer',
  'skater',
  'cossack',
  'curtsy',
  'shrimp',
  'meadows',
  'side-plank',
  'copenhagen',
];

function benchFromName(slug: string): { bench: BenchType; ambiguous: boolean } {
  if (slug.includes('incline')) {
    return { bench: 'incline', ambiguous: false };
  }
  if (slug.includes('decline')) {
    return { bench: 'decline', ambiguous: slug.includes('push-up') };
  }
  if (slug.includes('bench') || slug.includes('skull') || slug.includes('dumbbell-fly')) {
    return { bench: 'flat', ambiguous: false };
  }
  if (slug.startsWith('seated-') && slug.includes('dumbbell')) {
    return { bench: 'upright', ambiguous: false };
  }
  return { bench: 'none', ambiguous: false };
}

export function classifyExercise(slug: string, equipment: string): Classification {
  const override = EXERCISE_OVERRIDES[slug];
  const ruleFloor = FLOOR_KEYWORDS.some(k => slug.includes(k));
  const { bench, ambiguous: benchAmbiguous } = benchFromName(slug);
  const ruleUnilateral = UNILATERAL_KEYWORDS.some(k => slug.includes(k));

  if (override) {
    return {
      isFloor: override.isFloor ?? ruleFloor,
      benchType: override.benchType ?? bench,
      isUnilateral: override.isUnilateral ?? ruleUnilateral,
      source: 'override',
      ambiguous: false,
    };
  }

  const machineLike = ['Machine', 'Cable', 'Cardio'].includes(equipment);
  const ambiguous =
    !machineLike && (benchAmbiguous || AMBIGUOUS_KEYWORDS.some(k => slug.includes(k)));

  return {
    isFloor: machineLike ? false : ruleFloor,
    benchType: machineLike ? 'none' : bench,
    isUnilateral: ruleUnilateral,
    source: 'rule',
    ambiguous,
  };
}
