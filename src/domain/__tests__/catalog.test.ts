import { exercises as wgExercises } from '@bryllim/workout-guide';
import { buildCatalog } from '../catalog';
import { DEFAULT_MY_GYM, matchesFilter } from '../myGym';
import { MUSCLE_GROUPS, mapWgMuscles, sortEquipment, UNMAPPED_WG_MUSCLES } from '../muscles';
import { WG_FRAMES } from '@/data/wg-assets.generated';

const catalog = buildCatalog();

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

describe('library filter', () => {
  const base = {
    query: '',
    regions: [],
    equipment: [],
    myGym: { ...DEFAULT_MY_GYM, enabled: false },
  };

  it('shows the whole catalog with no filter and My gym off by default', () => {
    expect(catalog.filter(e => matchesFilter(e, { ...base, myGym: DEFAULT_MY_GYM }))).toHaveLength(
      catalog.length,
    );
  });

  it('a dumbbell-and-bench My gym hides machines, barbells and floor work', () => {
    const myGym = { enabled: true, equipment: ['Dumbbell', 'Bench'], hideFloor: true };
    const shown = catalog.filter(e => matchesFilter(e, { ...base, myGym }));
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

  it('matches any selected muscle group and any selected equipment, and both together', () => {
    const back = MUSCLE_GROUPS.find(g => g.id === 'back')!.regions;
    const regions = ['chest' as const, ...back];
    const hits = (e: (typeof catalog)[number]) =>
      regions.some(r => e.primaryMuscles.includes(r) || e.secondaryMuscles.includes(r));
    const muscle = catalog.filter(e => matchesFilter(e, { ...base, regions }));
    expect(muscle.some(e => e.primaryMuscles.includes('chest'))).toBe(true);
    expect(muscle.some(e => e.primaryMuscles.includes('lats'))).toBe(true);
    expect(muscle.every(hits)).toBe(true);

    const equipment = ['Barbell', 'Bench'];
    const gear = catalog.filter(e => matchesFilter(e, { ...base, equipment }));
    expect(gear.some(e => e.equipment.includes('Barbell'))).toBe(true);
    expect(gear.some(e => e.equipment.includes('Bench'))).toBe(true);

    const both = catalog.filter(e => matchesFilter(e, { ...base, regions, equipment }));
    expect(both.length).toBeGreaterThan(0);
    expect(both.every(e => hits(e) && e.equipment.some(q => equipment.includes(q)))).toBe(true);
  });

  it('lists common gym equipment first', () => {
    expect(sortEquipment(['Towel', 'Bench', 'Barbell', 'Chair'])).toEqual([
      'Barbell',
      'Bench',
      'Chair',
      'Towel',
    ]);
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
