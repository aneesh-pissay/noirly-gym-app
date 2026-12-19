import { EXERCISE_LIST, buildCatalog, slugify } from '@/domain/catalog';
import { figureFramesFor, planFor, stepsFor } from '@/domain/figure';

const noArt = EXERCISE_LIST.filter(e => !e.art);

describe('figure drawings', () => {
  it('draws three frames for every exercise in the list', () => {
    for (const e of EXERCISE_LIST) {
      const frames = figureFramesFor(slugify(e.name));
      expect(frames).toHaveLength(3);
      for (const svg of frames ?? []) {
        expect(svg.startsWith('<svg')).toBe(true);
        expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });

  it('moves between the first and last frame', () => {
    for (const e of noArt) {
      const [start, , end] = figureFramesFor(slugify(e.name)) ?? [];
      expect(start).not.toEqual(end);
    }
  });

  it('draws nothing for exercises outside the list', () => {
    expect(figureFramesFor('my-own-cable-move')).toBeUndefined();
    expect(figureFramesFor(null)).toBeUndefined();
  });

  it('reads the movement from the name', () => {
    expect(planFor('Dumbbell Incline Row', 'bench')).toMatchObject({
      pattern: 'row',
      position: 'proneIncline',
    });
    expect(planFor('Dumbbell Seated Calf Raise', 'bench')).toMatchObject({
      pattern: 'calfRaise',
      position: 'seated',
    });
    expect(planFor('Dumbbell Goblet Squat', 'dumbbell')).toMatchObject({
      pattern: 'squat',
      arms: 'twoHands',
    });
    expect(planFor('Dumbbell One Arm Kickback', 'dumbbell')).toMatchObject({
      pattern: 'kickback',
      arms: 'one',
    });
  });
});

describe('how-to steps', () => {
  it('writes steps for every exercise in the list', () => {
    for (const e of EXERCISE_LIST) {
      const steps = stepsFor(e.name, e.setup);
      expect(steps.length).toBeGreaterThanOrEqual(4);
      for (const s of steps) {
        expect(s).toMatch(/^[A-Z].*[.]$/);
      }
      expect(new Set(steps).size).toBe(steps.length);
    }
  });

  it('words one-arm exercises for one arm', () => {
    const steps = stepsFor('Dumbbell One Arm Bent-over Row', 'dumbbell').join(' ');
    expect(steps).toContain('Hold a dumbbell in one hand.');
    expect(steps).not.toMatch(/\bdumbbells\b/);
    expect(steps).toContain('switch to the other arm');
  });

  it('puts the steps on every catalog row', () => {
    for (const c of buildCatalog()) {
      expect(c.instructions.length).toBeGreaterThan(0);
    }
  });
});
