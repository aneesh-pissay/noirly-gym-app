/** Where someone is in a workout. Pure, so the player screen only has to draw it. */
export type Session = {
  phase: 'lift' | 'rest' | 'done';
  /** Position in the workout's exercise list. */
  exercise: number;
  /** Set to do now, or next while resting. Starts at 1. */
  set: number;
  setsDone: number;
};

export const START: Session = { phase: 'lift', exercise: 0, set: 1, setsDone: 0 };

/** Ticks off the current set: rest before the next one, or finish. */
export function finishSet(s: Session, exercises: number, sets: number): Session {
  const setsDone = s.setsDone + 1;
  if (s.set < sets) {
    return { phase: 'rest', exercise: s.exercise, set: s.set + 1, setsDone };
  }
  if (s.exercise + 1 < exercises) {
    return { phase: 'rest', exercise: s.exercise + 1, set: 1, setsDone };
  }
  return { ...s, phase: 'done', setsDone };
}

/** Moves on without doing the rest of this exercise. */
export function skipExercise(s: Session, exercises: number): Session {
  return s.exercise + 1 < exercises
    ? { ...s, phase: 'lift', exercise: s.exercise + 1, set: 1 }
    : { ...s, phase: 'done' };
}

export const endRest = (s: Session): Session => (s.phase === 'rest' ? { ...s, phase: 'lift' } : s);

export function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
