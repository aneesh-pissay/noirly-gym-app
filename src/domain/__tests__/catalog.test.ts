import { exercises as wgExercises } from '@bryllim/workout-guide';
import { buildCatalog } from '../catalog';
import { STARTER_ROUTINES } from '../starterRoutines';
import { DEFAULT_MY_GYM, fitsMyGym, matchesFilter } from '../myGym';
import { mapWgMuscles, UNMAPPED_WG_MUSCLES } from '../muscles';
import { WG_FRAMES } from '@/data/wg-assets.generated';

const catalog = buildCatalog();
const bySlug = new Map(catalog.map(e => [e.slug, e]));

describe('catalog', () => {
  it('turns every workout-guide exercise into a row with three frames', () => {
    expect(catalog).toHaveLength(wgExercises.length);
    for (const e of catalog) {
      expect(WG_FRAMES[e.slug]).toHaveLength(3);
    }
  });

  it('maps every muscle label except the documented unmappable ones', () => {
    const labels = new Set(wgExercises.flatMap(e => [e.primaryMuscle, ...e.secondaryMuscles]));
    expect(mapWgMuscles([...labels]).unknown).toEqual([]);
    const noRegion = [...labels].filter(l => mapWgMuscles([l]).regions.length === 0).sort();
    expect(noRegion).toEqual([...UNMAPPED_WG_MUSCLES].sort());
  });

  it('gives most exercises at least one primary region', () => {
    const missing = catalog.filter(e => e.primaryMuscles.length === 0);
    // Only cardio and mobility drills have no muscle region.
    for (const e of missing) {
      const wg = wgExercises.find(w => w.slug === e.slug)!;
      expect(UNMAPPED_WG_MUSCLES as readonly string[]).toContain(wg.primaryMuscle);
    }
  });
});

describe('starter routines', () => {
  it('only use catalog exercises that fit the default My gym preset and are not on the floor', () => {
    for (const routine of STARTER_ROUTINES) {
      expect(routine.items.length).toBeGreaterThan(0);
      for (const item of routine.items) {
        const e = bySlug.get(item.slug);
        expect(e).toBeDefined();
        expect(e!.isFloor).toBe(false);
        expect(fitsMyGym(e!, DEFAULT_MY_GYM)).toBe(true);
      }
    }
  });
});

describe('library filter', () => {
  const base = {
    query: '',
    regions: [],
    equipment: [],
    myGym: { ...DEFAULT_MY_GYM, enabled: false },
  };

  it('My gym hides machines, barbells and floor work', () => {
    const shown = catalog.filter(e => matchesFilter(e, { ...base, myGym: DEFAULT_MY_GYM }));
    expect(shown.length).toBeGreaterThan(20);
    expect(shown.every(e => !e.isFloor)).toBe(true);
    expect(shown.every(e => e.equipment.every(eq => ['Dumbbell', 'Bench'].includes(eq)))).toBe(
      true,
    );
  });

  it('searches names without caring about case or punctuation', () => {
    const shown = catalog.filter(e => matchesFilter(e, { ...base, query: 'GOBLET squat' }));
    expect(shown.map(e => e.slug)).toContain('goblet-squat');
  });

  it('filters by body-map region', () => {
    const shown = catalog.filter(e => matchesFilter(e, { ...base, regions: ['calves'] }));
    expect(shown.length).toBeGreaterThan(0);
    expect(
      shown.every(
        e => e.primaryMuscles.includes('calves') || e.secondaryMuscles.includes('calves'),
      ),
    ).toBe(true);
  });
});
