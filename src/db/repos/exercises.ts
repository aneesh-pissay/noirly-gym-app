import { and, asc, eq, inArray } from 'drizzle-orm';
import { getDb } from '../index';
import { newId } from '../id';
import { exercises, type ExerciseRow } from '../schema';

export type CustomExerciseInput = {
  name: string;
  equipment: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  isUnilateral: boolean;
  isFloor: boolean;
  benchType: ExerciseRow['benchType'];
  exerciseType?: ExerciseRow['exerciseType'];
  instructions?: string[];
};

export async function listExercises(
  opts: { includeArchived?: boolean } = {},
): Promise<ExerciseRow[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(exercises)
    .where(opts.includeArchived ? undefined : eq(exercises.archived, false))
    .orderBy(asc(exercises.name));
  return rows;
}

export async function getExercise(id: string): Promise<ExerciseRow | undefined> {
  const rows = await getDb().select().from(exercises).where(eq(exercises.id, id)).limit(1);
  return rows[0];
}

export async function getExercisesByIds(ids: string[]): Promise<ExerciseRow[]> {
  if (ids.length === 0) {
    return [];
  }
  return getDb().select().from(exercises).where(inArray(exercises.id, ids));
}

export async function getExerciseBySlug(slug: string): Promise<ExerciseRow | undefined> {
  const rows = await getDb()
    .select()
    .from(exercises)
    .where(and(eq(exercises.slug, slug), eq(exercises.source, 'wg')))
    .limit(1);
  return rows[0];
}

export async function createCustomExercise(input: CustomExerciseInput): Promise<string> {
  const id = `custom:${newId()}`;
  await getDb()
    .insert(exercises)
    .values({
      id,
      source: 'custom',
      name: input.name.trim(),
      exerciseType: input.exerciseType ?? 'weight_reps',
      equipment: input.equipment,
      primaryMuscles: input.primaryMuscles,
      secondaryMuscles: input.secondaryMuscles.filter(m => !input.primaryMuscles.includes(m)),
      isUnilateral: input.isUnilateral,
      isFloor: input.isFloor,
      benchType: input.benchType,
      instructions: input.instructions ?? null,
      archived: false,
    });
  return id;
}

export async function updateCustomExercise(id: string, input: CustomExerciseInput): Promise<void> {
  await getDb()
    .update(exercises)
    .set({
      name: input.name.trim(),
      exerciseType: input.exerciseType ?? 'weight_reps',
      equipment: input.equipment,
      primaryMuscles: input.primaryMuscles,
      secondaryMuscles: input.secondaryMuscles.filter(m => !input.primaryMuscles.includes(m)),
      isUnilateral: input.isUnilateral,
      isFloor: input.isFloor,
      benchType: input.benchType,
      instructions: input.instructions ?? null,
    })
    .where(and(eq(exercises.id, id), eq(exercises.source, 'custom')));
}

export async function setArchived(id: string, archived: boolean): Promise<void> {
  await getDb().update(exercises).set({ archived }).where(eq(exercises.id, id));
}

/** Attaches the user's own media (already copied into app storage), or clears it with null. */
export async function setCustomMedia(
  id: string,
  media: { uri: string; type: 'image' | 'gif' | 'video' } | null,
): Promise<void> {
  await getDb()
    .update(exercises)
    .set({ customMediaUri: media?.uri ?? null, customMediaType: media?.type ?? null })
    .where(eq(exercises.id, id));
}
