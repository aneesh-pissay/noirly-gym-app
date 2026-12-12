/**
 * The "My gym" preset: only show exercises the user can do with their equipment.
 * Default: dumbbells and a bench, with floor exercises hidden.
 */
export type MyGymPreset = {
  enabled: boolean;
  equipment: string[];
  hideFloor: boolean;
};

export const DEFAULT_MY_GYM: MyGymPreset = {
  enabled: true,
  equipment: ['Dumbbell', 'Bench'],
  hideFloor: true,
};

export type FilterableExercise = {
  equipment: string[];
  isFloor: boolean;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  name: string;
};

/** True when every piece of equipment the exercise needs is in the preset. */
export function fitsMyGym(e: FilterableExercise, preset: MyGymPreset): boolean {
  if (!preset.enabled) {
    return true;
  }
  if (preset.hideFloor && e.isFloor) {
    return false;
  }
  return e.equipment.every(eq => preset.equipment.includes(eq));
}

export type LibraryFilter = {
  query: string;
  regions: string[];
  equipment: string[];
  myGym: MyGymPreset;
};

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function matchesFilter<T extends FilterableExercise>(e: T, f: LibraryFilter): boolean {
  if (!fitsMyGym(e, f.myGym)) {
    return false;
  }
  if (f.equipment.length > 0 && !e.equipment.some(eq => f.equipment.includes(eq))) {
    return false;
  }
  if (
    f.regions.length > 0 &&
    !f.regions.some(r => e.primaryMuscles.includes(r) || e.secondaryMuscles.includes(r))
  ) {
    return false;
  }
  const q = normalizeText(f.query);
  if (q) {
    const name = normalizeText(e.name);
    return q.split(' ').every(word => name.includes(word));
  }
  return true;
}
