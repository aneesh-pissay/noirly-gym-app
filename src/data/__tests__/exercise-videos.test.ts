import { readdirSync } from 'fs';
import { join } from 'path';
import { EXERCISE_LIST, slugify } from '@/domain/catalog';
import { EXERCISE_VIDEOS } from '../exercise-videos';

describe('exercise videos', () => {
  it('only maps videos to exercises that are in the list', () => {
    const slugs = new Set(EXERCISE_LIST.map(e => slugify(e.name)));
    expect(Object.keys(EXERCISE_VIDEOS).filter(s => !slugs.has(s))).toEqual([]);
  });

  it('gives every file its own name, because Android ignores the extension', () => {
    const files = readdirSync(join(__dirname, '../../assets/exercises'));
    const names = files.map(f => f.replace(/\.[^.]+$/, '').replace(/[^a-z0-9_]/gi, ''));
    expect(files.length).toBeGreaterThan(0);
    expect(new Set(names).size).toBe(files.length);
  });
});
