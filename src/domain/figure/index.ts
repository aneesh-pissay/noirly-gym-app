/**
 * Noirly Gym's own figure drawings for exercises that have no workout-guide picture.
 * Original line art: a simple jointed figure posed from the exercise's movement plan.
 */
import { listEntryFor } from '../catalog';
import { figureFor } from './figures';
import { planFor } from './plan';
import { renderFigureFrames } from './render';

export { planFor } from './plan';
export { stepsFor } from './steps';

const cache = new Map<string, string[]>();

/** Three SVG frames (start, middle, end) for a built-in exercise, or undefined for others. */
export function figureFramesFor(slug: string | null | undefined): string[] | undefined {
  const entry = listEntryFor(slug);
  if (!entry || !slug) {
    return undefined;
  }
  let frames = cache.get(slug);
  if (!frames) {
    frames = renderFigureFrames(figureFor(planFor(entry.name, entry.setup)));
    cache.set(slug, frames);
  }
  return frames;
}
