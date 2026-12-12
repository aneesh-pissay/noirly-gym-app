/**
 * Turns the workout-guide catalog into Noirly Gym exercise rows.
 */
import { exercises as wgExercises, type Exercise as WgExercise } from '@bryllim/workout-guide';
import { classifyExercise, type BenchType } from './classify';
import { mapWgMuscles, type MuscleRegion } from './muscles';

export type CatalogExercise = {
  wgId: string;
  slug: string;
  name: string;
  equipment: string[];
  exerciseType: WgExercise['exerciseType'];
  primaryMuscles: MuscleRegion[];
  secondaryMuscles: MuscleRegion[];
  isUnilateral: boolean;
  isFloor: boolean;
  benchType: BenchType;
  isStretch: boolean;
};

export function toCatalogExercise(e: WgExercise): CatalogExercise {
  const primary = mapWgMuscles([e.primaryMuscle]).regions;
  const secondary = mapWgMuscles(e.secondaryMuscles).regions.filter(r => !primary.includes(r));
  const c = classifyExercise(e.slug, e.equipment);
  return {
    wgId: e.id,
    slug: e.slug,
    name: e.name,
    equipment: [e.equipment],
    exerciseType: e.exerciseType,
    primaryMuscles: primary,
    secondaryMuscles: secondary,
    isUnilateral: c.isUnilateral,
    isFloor: c.isFloor,
    benchType: c.benchType,
    isStretch: e.isStretch,
  };
}

export function buildCatalog(source: WgExercise[] = wgExercises): CatalogExercise[] {
  return source.map(toCatalogExercise);
}

/** Every equipment value in the catalog, in a stable order. */
export function catalogEquipment(source: WgExercise[] = wgExercises): string[] {
  return [...new Set(source.map(e => e.equipment))].sort();
}
