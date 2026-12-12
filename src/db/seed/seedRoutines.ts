import i18n from '@/i18n';
import { STARTER_ROUTINES } from '@/domain/starterRoutines';
import { kv } from '@/storage/kv';
import { getExerciseBySlug } from '../repos/exercises';
import { createRoutine } from '../repos/routines';

const FLAG = 'starterRoutines.seeded';

export async function seedStarterRoutines(): Promise<string[]> {
  const ids: string[] = [];
  for (const routine of STARTER_ROUTINES) {
    const items = [];
    for (const item of routine.items) {
      const ex = await getExerciseBySlug(item.slug);
      if (!ex) {
        continue;
      }
      items.push({
        exerciseId: ex.id,
        targetSets: item.sets,
        repMin: item.repMin,
        repMax: item.repMax,
        restSec: item.restSec,
        supersetGroup: item.supersetGroup ?? null,
      });
    }
    ids.push(
      await createRoutine({ name: i18n.t(`starter.${routine.key}`), items }, { isStarter: true }),
    );
  }
  return ids;
}

export async function seedStarterRoutinesIfNeeded(): Promise<void> {
  if (kv.getBoolean(FLAG)) {
    return;
  }
  await seedStarterRoutines();
  kv.set(FLAG, true);
}
