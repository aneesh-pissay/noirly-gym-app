import { exercises } from '@bryllim/workout-guide';
import { classifyExercise } from '../classify';
import { fitsMyGym, DEFAULT_MY_GYM, matchesFilter } from '../myGym';
import { buildCatalog } from '../catalog';
import { STARTER_ROUTINES } from '../starterRoutines';

describe('classifyExercise', () => {
  it('uses overrides first', () => {
    expect(classifyExercise('incline-dumbbell-press', 'Dumbbell')).toMatchObject({
      isFloor: false,
      benchType: 'incline',
      source: 'override',
    });
  });
  it('marks typical floor work as floor', () => {
    expect(classifyExercise('dead-bug', 'Bodyweight').isFloor).toBe(true);
    expect(classifyExercise('crunch', 'Bodyweight').isFloor).toBe(true);
    expect(classifyExercise('push-up', 'Bodyweight').isFloor).toBe(true);
  });
  it('never marks machines and cables as floor', () => {
    expect(classifyExercise('cable-crunch', 'Cable').isFloor).toBe(false);
  });
  it('detects unilateral work', () => {
    expect(classifyExercise('single-leg-calf-raise', 'Bodyweight').isUnilateral).toBe(true);
    expect(classifyExercise('goblet-squat', 'Dumbbell').isUnilateral).toBe(false);
  });
});

describe('catalog and My gym', () => {
  const catalog = buildCatalog(exercises);

  it('covers the whole workout-guide catalog', () => {
    expect(catalog).toHaveLength(exercises.length);
  });

  it('shows dumbbell work and hides floor work by default', () => {
    const shown = catalog.filter(e => fitsMyGym(e, DEFAULT_MY_GYM));
    expect(shown.length).toBeGreaterThan(20);
    expect(shown.every(e => !e.isFloor)).toBe(true);
    expect(shown.every(e => e.equipment.every(q => ['Dumbbell', 'Bench'].includes(q)))).toBe(true);
  });

  it('builds starter routines only from My gym exercises', () => {
    const bySlug = new Map(catalog.map(e => [e.slug, e]));
    for (const r of STARTER_ROUTINES) {
      for (const item of r.items) {
        const e = bySlug.get(item.slug);
        expect(e).toBeDefined();
        expect(fitsMyGym(e!, DEFAULT_MY_GYM)).toBe(true);
      }
    }
  });

  it('filters by search, region and equipment', () => {
    const base = {
      query: '',
      regions: [],
      equipment: [],
      myGym: { ...DEFAULT_MY_GYM, enabled: false },
    };
    const curls = catalog.filter(e =>
      matchesFilter(e, { ...base, query: 'Curl', regions: ['biceps'] }),
    );
    expect(curls.length).toBeGreaterThan(3);
    expect(curls.every(e => e.name.toLowerCase().includes('curl'))).toBe(true);
    const cable = catalog.filter(e => matchesFilter(e, { ...base, equipment: ['Cable'] }));
    expect(cable.every(e => e.equipment.includes('Cable'))).toBe(true);
  });
});
