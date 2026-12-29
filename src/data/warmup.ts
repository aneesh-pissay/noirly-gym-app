import type { Exercise } from './exercises';
import type { Workout, WorkoutType } from './workouts';

/** How long each move lasts, and the time to get into place before it. */
export const WARM_UP_SEC = 30;
export const GET_READY_SEC = 5;

const UPPER = ['jumping-jack', 'arm-circles', 'cat-camel', 'thread-the-needle'];
const LOWER = ['high-knees', 'hip-circles', 'hip-flexor-stretch', 'greatest-stretch'];
const WHOLE = ['jumping-jack', 'arm-circles', 'hip-circles', 'cat-camel', 'greatest-stretch'];

const MOVES: Record<WorkoutType, string[]> = {
  full: WHOLE,
  upper: UPPER,
  legs: LOWER,
  push: UPPER,
  pull: UPPER,
  chest: UPPER,
  back: UPPER,
  shoulders: UPPER,
  arms: UPPER,
  core: WHOLE,
};

/** Moves for the joints the workout is about to use. */
export const warmUpFor = (workout: Workout): string[] => MOVES[workout.type];

export const warmUpMinutes = (moves: string[]): number =>
  Math.round((moves.length * (GET_READY_SEC + WARM_UP_SEC)) / 60);

export type WarmUpStage = { name: 'ready' | 'move' | 'first' | 'second'; seconds: number };

/** What to do now, and for how long, with `left` seconds until this move is over. */
export function warmUpStage(left: number, move: Exercise): WarmUpStage {
  if (left > WARM_UP_SEC) {
    return { name: 'ready', seconds: left - WARM_UP_SEC };
  }
  if (!move.perSide) {
    return { name: 'move', seconds: left };
  }
  const half = WARM_UP_SEC / 2;
  return left > half ? { name: 'first', seconds: left - half } : { name: 'second', seconds: left };
}
