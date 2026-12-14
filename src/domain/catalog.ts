/**
 * Builds Noirly Gym's built-in exercise list.
 *
 * The list is the user's own dumbbell sheet (src/data/exercise-list.json): every row is an
 * exercise with its setup (dumbbell only, or dumbbell and bench) and target muscle. Where a row
 * is clearly the same movement as a workout-guide exercise, it links to that exercise's
 * animation (`art`). Rows without a link show Noirly Gym's own figure drawing
 * (src/domain/figure).
 */
import { exercises as wgExercises, type Exercise as WgExercise } from '@bryllim/workout-guide';
import LIST from '@/data/exercise-list.json';
import { classifyExercise, type BenchType } from './classify';
import { stepsFor } from './figure/steps';
import { mapWgMuscles, type MuscleRegion } from './muscles';

export type ListEntry = {
  name: string;
  setup: 'dumbbell' | 'bench';
  target: string;
  /** workout-guide slug whose frames show this movement. */
  art?: string;
};

export const EXERCISE_LIST = LIST as ListEntry[];

export type CatalogExercise = {
  /** Stable database id. */
  id: string;
  /** workout-guide id when the row reuses one (keeps history from earlier builds). */
  wgId: string | null;
  slug: string;
  /** workout-guide slug for the animation, if any. */
  artSlug: string | null;
  name: string;
  equipment: string[];
  exerciseType: WgExercise['exerciseType'];
  primaryMuscles: MuscleRegion[];
  secondaryMuscles: MuscleRegion[];
  isUnilateral: boolean;
  isFloor: boolean;
  benchType: BenchType;
  isStretch: boolean;
  /** How-to steps written for Noirly Gym. */
  instructions: string[];
};

export const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Database id for a workout-guide exercise from earlier builds. */
export const wgExerciseId = (wgId: string) => `wg:${wgId}`;
/** Database id for a list exercise without a workout-guide twin. */
export const listExerciseId = (slug: string) => `list:${slug}`;

const has = (name: string, ...words: string[]) => words.some(w => name.includes(w));

/** Primary muscles from the sheet's target column, sharpened by the exercise name. */
export function targetMuscles(target: string, name: string): MuscleRegion[] {
  const n = name.toLowerCase();
  switch (target) {
    case 'Biceps':
      return ['biceps'];
    case 'Triceps':
      return ['triceps'];
    case 'Forearms':
      return ['forearms'];
    case 'Calves':
      return ['calves'];
    case 'Traps':
      return ['traps'];
    case 'Glutes':
      return ['glutes'];
    case 'Hamstrings':
      return ['hamstrings'];
    case 'Quads':
    case 'Quadriceps':
      return ['quads'];
    case 'Pectorals':
    case 'Chest':
    case 'Serratus Anterior':
      return ['chest'];
    case 'Abs':
      return has(n, 'side', 'caster') ? ['obliques', 'abs'] : ['abs'];
    case 'Upper Back':
    case 'Middle Back':
      return has(n, 'row') ? ['upperBack', 'lats'] : ['upperBack'];
    case 'Cardiovascular System':
      return ['quads', 'glutes'];
    case 'Shoulders':
    case 'Delts':
      if (has(n, 'rear', 'reverse fly', 'reverse flyes', 'external', 'iron cross')) {
        return ['rearDelts'];
      }
      if (has(n, 'front', 'above head')) {
        return ['frontDelts'];
      }
      if (has(n, 'lateral', 'side', 'upright', 'deltoid', 'raise', 'scaption')) {
        return ['sideDelts'];
      }
      return ['frontDelts', 'sideDelts'];
    default:
      return [];
  }
}

/** Muscles that usually help, guessed from the movement pattern. */
export function helperMuscles(name: string, primary: MuscleRegion[]): MuscleRegion[] {
  const n = name.toLowerCase();
  const out: MuscleRegion[] = [];
  if (primary.includes('chest') && has(n, 'press', 'push')) {
    out.push('triceps', 'frontDelts');
  } else if (primary.includes('chest') && has(n, 'fly', 'flye', 'breeding')) {
    out.push('frontDelts');
  } else if (has(n, 'pullover')) {
    out.push('lats', 'triceps');
  }
  if (has(n, 'press') && primary.some(r => r === 'frontDelts' || r === 'sideDelts')) {
    out.push('triceps');
  }
  if (has(n, 'row') && !has(n, 'upright')) {
    out.push('biceps', 'rearDelts');
  }
  if (primary.includes('biceps') && has(n, 'curl')) {
    out.push('forearms');
  }
  if (has(n, 'squat', 'lunge', 'step-up', 'deadlift', 'clean', 'snatch', 'swing', 'burpee')) {
    out.push('glutes', 'quads', 'hamstrings');
  }
  if (has(n, 'deadlift', 'swing')) {
    out.push('lowerBack');
  }
  if (has(n, 'carry', 'walk')) {
    out.push('forearms', 'abs');
  }
  return [...new Set(out)].filter(r => !primary.includes(r));
}

function exerciseTypeFor(name: string, art: WgExercise | undefined): WgExercise['exerciseType'] {
  if (art) {
    return art.exerciseType;
  }
  const n = name.toLowerCase();
  if (has(n, 'push up', 'push-up')) {
    return 'bodyweight_reps';
  }
  if (has(n, 'carry')) {
    return 'distance_duration';
  }
  return 'weight_reps';
}

export function buildCatalog(
  list: ListEntry[] = EXERCISE_LIST,
  source: WgExercise[] = wgExercises,
): CatalogExercise[] {
  const wgBySlug = new Map(source.map(e => [e.slug, e]));
  const claimed = new Set<string>();
  return list.map(entry => {
    const slug = slugify(entry.name);
    const art = entry.art ? wgBySlug.get(entry.art) : undefined;
    // The first row that links to a workout-guide exercise keeps that exercise's database id,
    // so sets logged against it in earlier builds stay attached.
    const reuse = art && !claimed.has(art.id) ? art : undefined;
    if (reuse) {
      claimed.add(reuse.id);
    }
    const equipment = entry.setup === 'bench' ? ['Dumbbell', 'Bench'] : ['Dumbbell'];
    const primary = targetMuscles(entry.target, entry.name);
    const fromArt = art ? mapWgMuscles([art.primaryMuscle, ...art.secondaryMuscles]).regions : [];
    const secondary = [...new Set([...helperMuscles(entry.name, primary), ...fromArt])].filter(
      r => !primary.includes(r),
    );
    const c = classifyExercise(slug, 'Dumbbell');
    let benchType = c.benchType;
    if (entry.setup === 'dumbbell') {
      benchType = 'none';
    } else if (benchType === 'none') {
      benchType = slug.includes('seated') || slug.includes('preacher') ? 'upright' : 'flat';
    }
    return {
      id: reuse ? wgExerciseId(reuse.id) : listExerciseId(slug),
      wgId: reuse ? reuse.id : null,
      slug,
      artSlug: art ? art.slug : null,
      name: entry.name,
      equipment,
      exerciseType: exerciseTypeFor(entry.name, art),
      primaryMuscles: primary,
      secondaryMuscles: secondary,
      isUnilateral: c.isUnilateral,
      isFloor: c.isFloor,
      benchType,
      isStretch: false,
      instructions: stepsFor(entry.name, entry.setup),
    };
  });
}

/** Animation slug for an exercise row: its link in the list, or its own slug for older rows. */
const ART_BY_SLUG: Record<string, string> = Object.fromEntries(
  EXERCISE_LIST.filter(e => e.art).map(e => [slugify(e.name), e.art as string]),
);
export const artSlugFor = (slug: string | null | undefined): string | undefined =>
  slug ? ART_BY_SLUG[slug] ?? slug : undefined;

const LIST_BY_SLUG = new Map(EXERCISE_LIST.map(e => [slugify(e.name), e]));
/** The list row behind a built-in exercise, by its slug. */
export const listEntryFor = (slug: string | null | undefined): ListEntry | undefined =>
  slug ? LIST_BY_SLUG.get(slug) : undefined;
