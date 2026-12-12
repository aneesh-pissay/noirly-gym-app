/**
 * Noirly Gym's muscle taxonomy and the mapping from workout-guide muscle labels.
 */

export const MUSCLE_REGIONS = [
  'chest',
  'frontDelts',
  'sideDelts',
  'rearDelts',
  'traps',
  'lats',
  'upperBack',
  'lowerBack',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
  'adductors',
] as const;

export type MuscleRegion = (typeof MUSCLE_REGIONS)[number];

export function isMuscleRegion(value: string): value is MuscleRegion {
  return (MUSCLE_REGIONS as readonly string[]).includes(value);
}

/**
 * workout-guide muscle label → Noirly Gym regions.
 * Labels mapped to an empty array are deliberately not muscles (see UNMAPPED_WG_MUSCLES).
 */
export const WG_MUSCLE_MAP: Record<string, MuscleRegion[]> = {
  Chest: ['chest'],
  Shoulders: ['frontDelts', 'sideDelts'],
  'Rear Delts': ['rearDelts'],
  'Upper Back': ['upperBack', 'traps'],
  Back: ['lats', 'upperBack'],
  Lats: ['lats'],
  'Lower Back': ['lowerBack'],
  'Posterior Chain': ['glutes', 'hamstrings', 'lowerBack'],
  Biceps: ['biceps'],
  Triceps: ['triceps'],
  Forearms: ['forearms'],
  Grip: ['forearms'],
  Core: ['abs', 'obliques'],
  Glutes: ['glutes'],
  Quads: ['quads'],
  Hamstrings: ['hamstrings'],
  Calves: ['calves'],
  Adductors: ['adductors'],
  Groin: ['adductors'],
  Legs: ['quads', 'hamstrings', 'glutes'],
  Hips: ['glutes', 'adductors'],
  Mobility: [],
  Cardio: [],
};

/** Labels that intentionally have no region (they describe a training goal, not a muscle). */
export const UNMAPPED_WG_MUSCLES = ['Mobility', 'Cardio'] as const;

/** Maps a list of workout-guide labels to unique regions. Unknown labels are reported. */
export function mapWgMuscles(labels: string[]): {
  regions: MuscleRegion[];
  unknown: string[];
} {
  const regions = new Set<MuscleRegion>();
  const unknown: string[] = [];
  for (const label of labels) {
    const mapped = WG_MUSCLE_MAP[label];
    if (!mapped) {
      unknown.push(label);
      continue;
    }
    mapped.forEach(r => regions.add(r));
  }
  return { regions: [...regions], unknown };
}

/**
 * Share of a set credited to each region: primary muscles get 1 set,
 * secondary muscles get half a set. A region listed as both counts as primary.
 */
export function setCredit(
  primary: MuscleRegion[],
  secondary: MuscleRegion[],
): Partial<Record<MuscleRegion, number>> {
  const credit: Partial<Record<MuscleRegion, number>> = {};
  for (const r of secondary) {
    credit[r] = 0.5;
  }
  for (const r of primary) {
    credit[r] = 1;
  }
  return credit;
}

/** Sums set credit per region over many sets. */
export function sumRegionSets(
  sets: Array<{ primary: MuscleRegion[]; secondary: MuscleRegion[] }>,
): Partial<Record<MuscleRegion, number>> {
  const totals: Partial<Record<MuscleRegion, number>> = {};
  for (const s of sets) {
    const credit = setCredit(s.primary, s.secondary);
    for (const [region, value] of Object.entries(credit) as Array<[MuscleRegion, number]>) {
      totals[region] = (totals[region] ?? 0) + value;
    }
  }
  return totals;
}
