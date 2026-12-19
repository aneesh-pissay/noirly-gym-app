import { exercises } from '@bryllim/workout-guide';
import {
  MUSCLE_REGIONS,
  UNMAPPED_WG_MUSCLES,
  WG_MUSCLE_MAP,
  mapWgMuscles,
  setCredit,
  sumRegionSets,
} from '../muscles';

describe('muscle mapping', () => {
  const labels = new Set<string>();
  for (const e of exercises) {
    labels.add(e.primaryMuscle);
    e.secondaryMuscles.forEach(m => labels.add(m));
  }

  it('knows every muscle label in the workout-guide catalog', () => {
    const unknown = [...labels].filter(l => !(l in WG_MUSCLE_MAP));
    expect(unknown).toEqual([]);
  });

  it('only leaves the documented non-muscle labels without a region', () => {
    const empty = Object.entries(WG_MUSCLE_MAP)
      .filter(([, regions]) => regions.length === 0)
      .map(([label]) => label);
    expect(empty.sort()).toEqual([...UNMAPPED_WG_MUSCLES].sort());
  });

  it('maps only to known regions', () => {
    for (const regions of Object.values(WG_MUSCLE_MAP)) {
      regions.forEach(r => expect(MUSCLE_REGIONS).toContain(r));
    }
  });

  it('dedupes and reports unknown labels', () => {
    expect(mapWgMuscles(['Shoulders', 'Shoulders', 'Nope'])).toEqual({
      regions: ['frontDelts', 'sideDelts'],
      unknown: ['Nope'],
    });
  });

  it('gives at least one region to every non-stretch, non-cardio exercise', () => {
    const missing = exercises
      .filter(e => !e.isStretch && e.equipment !== 'Cardio')
      .filter(e => mapWgMuscles([e.primaryMuscle]).regions.length === 0)
      .map(e => e.slug);
    expect(missing).toEqual([]);
  });
});

describe('set credit', () => {
  it('credits primary 1 and secondary 0.5, primary wins', () => {
    expect(setCredit(['chest'], ['triceps', 'chest'])).toEqual({ chest: 1, triceps: 0.5 });
  });
  it('sums across sets', () => {
    expect(
      sumRegionSets([
        { primary: ['chest'], secondary: ['triceps'] },
        { primary: ['triceps'], secondary: [] },
      ]),
    ).toEqual({ chest: 1, triceps: 1.5 });
  });
});
