import { exercises as wgExercises } from '@bryllim/workout-guide';
import { artSlugFor, buildCatalog, EXERCISE_LIST } from '../catalog';
import { DEFAULT_MY_GYM, matchesFilter } from '../myGym';
import { MUSCLE_GROUPS, mapWgMuscles, sortEquipment, UNMAPPED_WG_MUSCLES } from '../muscles';
import { WG_FRAMES } from '@/data/wg-assets.generated';

const catalog = buildCatalog();

describe('catalog', () => {
  it('holds exactly the exercises in the list, each with a unique id and slug', () => {
    expect(catalog).toHaveLength(EXERCISE_LIST.length);
    expect(new Set(catalog.map(e => e.id)).size).toBe(catalog.length);
    expect(new Set(catalog.map(e => e.slug)).size).toBe(catalog.length);
    expect(catalog.every(e => e.equipment.includes('Dumbbell'))).toBe(true);
  });

  it('links art only to workout-guide exercises whose frames are bundled', () => {
    const linked = catalog.filter(e => e.artSlug);
    expect(linked.length).toBeGreaterThan(30);
    for (const e of linked) {
      expect(WG_FRAMES[e.artSlug!]).toHaveLength(3);
      expect(WG_FRAMES[artSlugFor(e.slug)!]).toHaveLength(3);
    }
    expect(artSlugFor('dumbbell-zottman-curl')).toBe('dumbbell-zottman-curl');
    expect(WG_FRAMES['dumbbell-zottman-curl']).toBeUndefined();
  });

  it('keeps workout-guide ids for one row per linked exercise so history carries over', () => {
    const reused = catalog.filter(e => e.wgId);
    expect(new Set(reused.map(e => e.wgId)).size).toBe(reused.length);
    expect(catalog.find(e => e.name === 'Dumbbell Lateral Raise')!.id).toBe(
      'wg:exercise-lateral-raise',
    );
    expect(catalog.find(e => e.name === 'Side Lateral Raise')!.id).toBe('list:side-lateral-raise');
  });

  it('gives every exercise a target muscle and the right bench', () => {
    expect(catalog.filter(e => e.primaryMuscles.length === 0)).toEqual([]);
    const bench = catalog.find(e => e.name === 'Dumbbell Bench Press')!;
    expect(bench).toMatchObject({ equipment: ['Dumbbell', 'Bench'], benchType: 'flat' });
    expect(catalog.find(e => e.name === 'Dumbbell Incline Fly')!.benchType).toBe('incline');
    expect(catalog.find(e => e.name === 'Dumbbell Rear Fly')!.primaryMuscles).toEqual([
      'rearDelts',
    ]);
    expect(catalog.find(e => e.name === 'Dumbbell Lateral Raise')!.primaryMuscles).toEqual([
      'sideDelts',
    ]);
  });

  it('maps every workout-guide muscle label except the documented unmappable ones', () => {
    const labels = new Set(wgExercises.flatMap(e => [e.primaryMuscle, ...e.secondaryMuscles]));
    expect(mapWgMuscles([...labels]).unknown).toEqual([]);
    const noRegion = [...labels].filter(l => mapWgMuscles([l]).regions.length === 0).sort();
    expect(noRegion).toEqual([...UNMAPPED_WG_MUSCLES].sort());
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
    expect(shown.map(e => e.slug)).toContain('dumbbell-goblet-squat');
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

    const equipment = ['Bench'];
    const gear = catalog.filter(e => matchesFilter(e, { ...base, equipment }));
    expect(gear.length).toBeGreaterThan(100);
    expect(gear.every(e => e.equipment.includes('Bench'))).toBe(true);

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
