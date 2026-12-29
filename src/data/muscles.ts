export type Muscle =
  | 'chest'
  | 'frontDelts'
  | 'sideDelts'
  | 'rearDelts'
  | 'traps'
  | 'lats'
  | 'upperBack'
  | 'lowerBack'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves'
  | 'shins'
  | 'adductors';

const MUSCLE_NAMES: Record<Muscle, string> = {
  chest: 'chest',
  frontDelts: 'front shoulders',
  sideDelts: 'side shoulders',
  rearDelts: 'rear shoulders',
  traps: 'traps',
  lats: 'lats',
  upperBack: 'upper back',
  lowerBack: 'lower back',
  biceps: 'biceps',
  triceps: 'triceps',
  forearms: 'forearms',
  abs: 'abs',
  obliques: 'side abs',
  glutes: 'glutes',
  quads: 'quads',
  hamstrings: 'hamstrings',
  calves: 'calves',
  shins: 'shins',
  adductors: 'inner thighs',
};

/** "Chest, triceps, front shoulders" */
export function muscleList(muscles: Muscle[]): string {
  const text = muscles.map(m => MUSCLE_NAMES[m]).join(', ');
  return text[0].toUpperCase() + text.slice(1);
}
