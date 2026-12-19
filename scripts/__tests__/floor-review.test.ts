/**
 * Keeps docs/floor-review.md in step with the floor/bench rules.
 * `npm run gen:floor-review` rewrites the file; a normal test run fails if it is stale.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { exercises as wgExercises } from '@bryllim/workout-guide';
import { classifyExercise } from '@/domain/classify';

const FILE = path.join(__dirname, '../../docs/floor-review.md');

function render(): string {
  const rows = wgExercises
    .map(e => ({ e, c: classifyExercise(e.slug, e.equipment) }))
    .filter(({ c }) => c.ambiguous)
    .sort((a, b) => a.e.slug.localeCompare(b.e.slug));
  const lines = [
    '# Floor and bench review',
    '',
    'Exercises whose floor or bench setting came from a name rule and could reasonably go either way.',
    'Each was decided by the rule shown. To change one, add it to `src/data/exercise-overrides.ts`;',
    'it then leaves this list. Regenerate with `npm run gen:floor-review`.',
    '',
    `Ambiguous exercises: ${rows.length} of ${wgExercises.length}.`,
    '',
    '| Exercise | Slug | Equipment | Floor | Bench |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(
      ({ e, c }) =>
        `| ${e.name} | \`${e.slug}\` | ${e.equipment} | ${c.isFloor ? 'yes' : 'no'} | ${
          c.benchType
        } |`,
    ),
    '',
  ];
  return lines.join('\n');
}

describe('docs/floor-review.md', () => {
  it('matches the current classification rules', () => {
    const expected = render();
    if (process.env.GEN_FLOOR_REVIEW) {
      writeFileSync(FILE, expected);
    }
    expect(existsSync(FILE) ? readFileSync(FILE, 'utf8') : '').toBe(expected);
  });
});
