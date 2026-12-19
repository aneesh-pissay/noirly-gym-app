/**
 * Placeholder for the 3D coach clip toggle (Phase 9). Renders nothing until
 * COACH_CLIPS has an entry for the exercise.
 */
import { COACH_CLIPS } from '@/data/coach-clips';

export function hasCoachClip(exerciseId: string): boolean {
  return exerciseId in COACH_CLIPS;
}

export function CoachSlot(_props: { exerciseId: string }) {
  return null;
}
