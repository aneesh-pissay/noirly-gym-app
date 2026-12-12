import { kv } from '@/storage/kv';
import { deleteStarterRoutines } from '../repos/routines';

const FLAG = 'starterRoutines.removed';

/**
 * The app no longer ships starter routines. Earlier builds seeded four on first launch; remove
 * them once so every routine on the Workout tab is one you made.
 */
export async function removeStarterRoutinesOnce(): Promise<void> {
  if (kv.getBoolean(FLAG)) {
    return;
  }
  await deleteStarterRoutines();
  kv.set(FLAG, true);
}
