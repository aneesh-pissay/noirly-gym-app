import type { Muscle } from './muscles';

export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Area =
  | 'Legs'
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Core'
  | 'Whole body';

export const AREAS: Area[] = [
  'Legs',
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Forearms',
  'Core',
  'Whole body',
];

export type Exercise = {
  id: string;
  name: string;
  /** The level it first appears at. */
  level: Level;
  area: Area;
  muscles: Muscle[];
  /** What to set up besides the dumbbells. */
  bench?: 'flat' | 'incline' | 'decline';
  /** Reps count for each arm or leg. */
  perSide?: 'arm' | 'leg' | 'side';
  /** Reps, when the level's usual number does not suit it. */
  reps?: number;
  steps: string[];
  /** The one thing to watch. */
  cue: string;
};

export const EXERCISES: Exercise[] = [
  // Beginner
  {
    id: 'squat',
    name: 'Squat',
    level: 'beginner',
    area: 'Legs',
    muscles: ['quads', 'glutes'],
    steps: [
      'Stand with your feet about shoulder-width apart and a dumbbell in each hand at your sides.',
      'Sit your hips back and down until your thighs are about level with the floor.',
      'Push through your whole foot to stand back up.',
    ],
    cue: 'Keep your chest up and your knees in line with your toes.',
  },
  {
    id: 'goblet-squat',
    name: 'Goblet squat',
    level: 'beginner',
    area: 'Legs',
    muscles: ['quads', 'glutes'],
    steps: [
      'Hold one dumbbell upright against your chest with both hands.',
      'Sit your hips down between your knees until your thighs are about level with the floor.',
      'Push through your whole foot to stand back up.',
    ],
    cue: 'Keep the dumbbell touching your chest the whole time.',
  },
  {
    id: 'romanian-deadlift',
    name: 'Romanian deadlift',
    level: 'beginner',
    area: 'Legs',
    muscles: ['hamstrings', 'glutes', 'lowerBack'],
    steps: [
      'Stand tall with a dumbbell in each hand in front of your thighs, knees slightly bent.',
      'Push your hips back and slide the dumbbells down your legs until you feel a stretch behind your thighs.',
      'Drive your hips forward to stand back up.',
    ],
    cue: 'Keep your back flat and the dumbbells close to your legs.',
  },
  {
    id: 'calf-raise',
    name: 'Calf raise',
    level: 'beginner',
    area: 'Legs',
    muscles: ['calves'],
    reps: 15,
    steps: [
      'Stand tall with a dumbbell in each hand at your sides.',
      'Push through the balls of your feet and lift your heels as high as you can.',
      'Hold for a second, then lower your heels slowly.',
    ],
    cue: 'Go straight up. Do not rock forward.',
  },
  {
    id: 'bench-press',
    name: 'Bench press',
    level: 'beginner',
    area: 'Chest',
    muscles: ['chest', 'triceps', 'frontDelts'],
    bench: 'flat',
    steps: [
      'Lie on the bench with your feet flat on the floor and the dumbbells straight up over your chest.',
      'Lower them to the sides of your chest, elbows about 45 degrees from your body.',
      'Press them back up until your arms are straight.',
    ],
    cue: 'Keep your shoulder blades pulled back and your feet planted.',
  },
  {
    id: 'incline-press',
    name: 'Incline press',
    level: 'beginner',
    area: 'Chest',
    muscles: ['chest', 'frontDelts', 'triceps'],
    bench: 'incline',
    steps: [
      'Lie back on the bench with the dumbbells straight up over your upper chest.',
      'Lower them to the sides of your chest, elbows about 45 degrees from your body.',
      'Press them back up until your arms are straight.',
    ],
    cue: 'Keep your lower back close to the pad.',
  },
  {
    id: 'one-arm-row',
    name: 'One-arm row',
    level: 'beginner',
    area: 'Back',
    muscles: ['lats', 'upperBack', 'biceps'],
    perSide: 'arm',
    steps: [
      'Hinge forward at the hips with a flat back and let one dumbbell hang straight down.',
      'Pull it toward your hip, keeping your elbow close to your body.',
      'Pause at the top, then lower it slowly. Finish one arm, then switch.',
    ],
    cue: 'Keep your chest facing the floor. Do not twist to lift the weight.',
  },
  {
    id: 'shrug',
    name: 'Shrug',
    level: 'beginner',
    area: 'Back',
    muscles: ['traps'],
    reps: 12,
    steps: [
      'Stand tall with a dumbbell in each hand and your arms straight.',
      'Lift your shoulders toward your ears as high as you can.',
      'Hold for a second, then lower slowly.',
    ],
    cue: 'Move straight up and down. Do not roll your shoulders.',
  },
  {
    id: 'seated-press',
    name: 'Seated shoulder press',
    level: 'beginner',
    area: 'Shoulders',
    muscles: ['frontDelts', 'sideDelts', 'triceps'],
    bench: 'flat',
    steps: [
      'Sit on the end of the bench with the dumbbells at shoulder height, elbows under your wrists.',
      'Press them straight up until your arms are almost straight.',
      'Lower them slowly back to your shoulders.',
    ],
    cue: 'Brace your stomach so your lower back does not arch.',
  },
  {
    id: 'side-raise',
    name: 'Side raise',
    level: 'beginner',
    area: 'Shoulders',
    muscles: ['sideDelts'],
    reps: 12,
    steps: [
      'Stand tall with the dumbbells at your sides and your elbows slightly bent.',
      'Raise your arms out to the sides until they are level with your shoulders.',
      'Lower them slowly.',
    ],
    cue: 'Lead with your elbows and keep your shoulders down.',
  },
  {
    id: 'biceps-curl',
    name: 'Biceps curl',
    level: 'beginner',
    area: 'Biceps',
    muscles: ['biceps'],
    steps: [
      'Stand tall with a dumbbell in each hand and your arms straight.',
      'Curl the dumbbells up toward your shoulders, elbows close to your body.',
      'Lower them slowly until your arms are straight again.',
    ],
    cue: 'Keep your upper arms still. Do not swing your body.',
  },
  {
    id: 'seated-curl',
    name: 'Seated curl',
    level: 'beginner',
    area: 'Biceps',
    muscles: ['biceps'],
    bench: 'flat',
    steps: [
      'Sit tall on the end of the bench with your arms hanging straight at your sides.',
      'Curl the dumbbells up toward your shoulders.',
      'Lower them slowly until your arms are straight again.',
    ],
    cue: 'Sit still and let only your forearms move.',
  },
  {
    id: 'hammer-curl',
    name: 'Hammer curl',
    level: 'beginner',
    area: 'Biceps',
    muscles: ['biceps', 'forearms'],
    steps: [
      'Stand tall with the dumbbells at your sides, palms facing each other.',
      'Curl them up toward your shoulders without turning your palms.',
      'Lower them slowly until your arms are straight again.',
    ],
    cue: 'Keep your elbows close to your body.',
  },
  {
    id: 'overhead-extension',
    name: 'Overhead extension',
    level: 'beginner',
    area: 'Triceps',
    muscles: ['triceps'],
    steps: [
      'Hold one dumbbell in both hands, cupping the top end, and lift it straight up over your head.',
      'Bend your elbows to lower it behind your head.',
      'Straighten your arms to lift it back up.',
    ],
    cue: 'Keep your elbows pointing forward and close to your head.',
  },
  {
    id: 'side-bend',
    name: 'Side bend',
    level: 'beginner',
    area: 'Core',
    muscles: ['obliques'],
    perSide: 'side',
    reps: 12,
    steps: [
      'Stand tall with a dumbbell in one hand and your other hand on your hip.',
      'Bend slowly to the side holding the dumbbell.',
      'Pull yourself back up until you stand straight. Finish one side, then switch.',
    ],
    cue: 'Bend straight to the side, not forward.',
  },

  // Intermediate
  {
    id: 'lunge',
    name: 'Lunge',
    level: 'intermediate',
    area: 'Legs',
    muscles: ['quads', 'glutes'],
    perSide: 'leg',
    steps: [
      'Stand tall with a dumbbell in each hand at your sides.',
      'Take a big step back and lower your hips until both knees are bent about 90 degrees.',
      'Push through your front heel to bring your feet back together.',
    ],
    cue: 'Stay upright and keep your front knee over your ankle.',
  },
  {
    id: 'step-up',
    name: 'Step-up',
    level: 'intermediate',
    area: 'Legs',
    muscles: ['quads', 'glutes'],
    bench: 'flat',
    perSide: 'leg',
    steps: [
      'Stand facing the bench with a dumbbell in each hand and one foot flat on top.',
      'Push through that heel until your leg is straight.',
      'Step back down slowly. Finish one leg, then switch.',
    ],
    cue: 'Lift with the top leg. Do not push off the floor.',
  },
  {
    id: 'fly',
    name: 'Fly',
    level: 'intermediate',
    area: 'Chest',
    muscles: ['chest'],
    bench: 'flat',
    steps: [
      'Lie on the bench with the dumbbells straight up over your chest, palms facing each other.',
      'With your elbows slightly bent, open your arms wide until you feel a stretch in your chest.',
      'Bring them back together along the same arc.',
    ],
    cue: 'Keep the bend in your elbows fixed. Do not turn it into a press.',
  },
  {
    id: 'decline-press',
    name: 'Decline press',
    level: 'intermediate',
    area: 'Chest',
    muscles: ['chest', 'triceps'],
    bench: 'decline',
    steps: [
      'Hook your legs under the pads and lie back with the dumbbells straight up over your chest.',
      'Lower them to the sides of your chest, elbows about 45 degrees from your body.',
      'Press them back up until your arms are straight.',
    ],
    cue: 'Make sure your legs are locked in before you lie back.',
  },
  {
    id: 'pullover',
    name: 'Pullover',
    level: 'intermediate',
    area: 'Chest',
    muscles: ['chest', 'lats'],
    bench: 'flat',
    steps: [
      'Lie on the bench holding one dumbbell in both hands above your chest.',
      'With your elbows slightly bent, lower it back over your head until you feel a stretch.',
      'Pull it back over your chest along the same arc.',
    ],
    cue: 'Keep your hips down and your lower back from arching.',
  },
  {
    id: 'bent-over-row',
    name: 'Bent-over row',
    level: 'intermediate',
    area: 'Back',
    muscles: ['lats', 'upperBack', 'biceps'],
    steps: [
      'Hinge forward at the hips with a flat back and let the dumbbells hang straight down.',
      'Pull them toward your hips, elbows close to your body.',
      'Squeeze your shoulder blades together, then lower slowly.',
    ],
    cue: 'Keep your back flat and still. Do not jerk the weight.',
  },
  {
    id: 'standing-press',
    name: 'Standing press',
    level: 'intermediate',
    area: 'Shoulders',
    muscles: ['frontDelts', 'sideDelts', 'triceps'],
    steps: [
      'Stand tall with the dumbbells at shoulder height, elbows under your wrists.',
      'Press them straight up until your arms are almost straight.',
      'Lower them slowly back to your shoulders.',
    ],
    cue: 'Squeeze your glutes so your lower back does not arch.',
  },
  {
    id: 'arnold-press',
    name: 'Arnold press',
    level: 'intermediate',
    area: 'Shoulders',
    muscles: ['frontDelts', 'sideDelts', 'triceps'],
    bench: 'flat',
    steps: [
      'Sit on the end of the bench with the dumbbells in front of your shoulders, palms facing you.',
      'Turn your palms forward as you press the dumbbells overhead.',
      'Turn them back as you lower to the start.',
    ],
    cue: 'Make the turn and the press one smooth movement.',
  },
  {
    id: 'front-raise',
    name: 'Front raise',
    level: 'intermediate',
    area: 'Shoulders',
    muscles: ['frontDelts'],
    steps: [
      'Stand tall with the dumbbells in front of your thighs, palms facing you.',
      'Lift your arms forward, almost straight, to shoulder height.',
      'Lower them slowly.',
    ],
    cue: 'Do not lean back to lift the weight.',
  },
  {
    id: 'rear-raise',
    name: 'Rear raise',
    level: 'intermediate',
    area: 'Shoulders',
    muscles: ['rearDelts', 'upperBack'],
    reps: 12,
    steps: [
      'Hinge forward at the hips with a flat back, dumbbells hanging and elbows slightly bent.',
      'Raise your arms out to the sides until they are level with your back.',
      'Squeeze your shoulder blades together, then lower slowly.',
    ],
    cue: 'Lead with your elbows and keep your neck relaxed.',
  },
  {
    id: 'incline-curl',
    name: 'Incline curl',
    level: 'intermediate',
    area: 'Biceps',
    muscles: ['biceps'],
    bench: 'incline',
    steps: [
      'Lie back on the bench and let your arms hang straight down.',
      'Curl the dumbbells up toward your shoulders.',
      'Lower them slowly until your arms are straight again.',
    ],
    cue: 'Do not let your elbows drift forward.',
  },
  {
    id: 'concentration-curl',
    name: 'Concentration curl',
    level: 'intermediate',
    area: 'Biceps',
    muscles: ['biceps'],
    bench: 'flat',
    perSide: 'arm',
    steps: [
      'Sit on the end of the bench and rest the back of one upper arm against your inner thigh.',
      'Curl the dumbbell up toward your shoulder, moving only your forearm.',
      'Lower it slowly. Finish one arm, then switch.',
    ],
    cue: 'Keep your upper arm resting on your thigh.',
  },
  {
    id: 'lying-extension',
    name: 'Lying extension',
    level: 'intermediate',
    area: 'Triceps',
    muscles: ['triceps'],
    bench: 'flat',
    steps: [
      'Lie on the bench with the dumbbells straight up above your shoulders, palms facing each other.',
      'Bend your elbows to lower them beside your head.',
      'Straighten your arms to press them back up.',
    ],
    cue: 'Keep your upper arms still and pointing up.',
  },
  {
    id: 'kickback',
    name: 'Kickback',
    level: 'intermediate',
    area: 'Triceps',
    muscles: ['triceps'],
    reps: 12,
    steps: [
      'Hinge forward with a flat back, upper arms along your body and elbows bent.',
      'Push the dumbbells back until your arms are straight.',
      'Pause, then bend your elbows to lower slowly.',
    ],
    cue: 'Only your forearms move.',
  },
  {
    id: 'wrist-curl',
    name: 'Wrist curl',
    level: 'intermediate',
    area: 'Forearms',
    muscles: ['forearms'],
    bench: 'flat',
    reps: 15,
    steps: [
      'Kneel beside the bench with your forearms on the pad, palms up and hands past the edge.',
      'Let your wrists bend down under the weight.',
      'Curl your hands up as far as they go, then lower slowly.',
    ],
    cue: 'Keep your forearms flat on the pad and start light.',
  },

  // Advanced
  {
    id: 'split-squat',
    name: 'Single-leg split squat',
    level: 'advanced',
    area: 'Legs',
    muscles: ['quads', 'glutes'],
    bench: 'flat',
    perSide: 'leg',
    steps: [
      'Stand in front of the bench with a dumbbell in each hand and the top of your back foot on the pad.',
      'Lower straight down until your front thigh is about level with the floor.',
      'Push through your front heel to stand back up. Finish one leg, then switch.',
    ],
    cue: 'Keep most of your weight on your front foot.',
  },
  {
    id: 'single-leg-squat',
    name: 'Single-leg squat',
    level: 'advanced',
    area: 'Legs',
    muscles: ['quads', 'glutes'],
    bench: 'flat',
    perSide: 'leg',
    reps: 6,
    steps: [
      'Stand on one leg in front of the bench with the other leg held out in front of you.',
      'Sit back slowly until you lightly touch the bench.',
      'Push through your heel to stand back up. Finish one leg, then switch.',
    ],
    cue: 'Learn it without weight first, then hold one dumbbell at your chest.',
  },
  {
    id: 'single-leg-deadlift',
    name: 'Single-leg deadlift',
    level: 'advanced',
    area: 'Legs',
    muscles: ['hamstrings', 'glutes', 'lowerBack'],
    perSide: 'leg',
    steps: [
      'Stand on one leg with a dumbbell in each hand and that knee slightly bent.',
      'Tip forward from the hip as your free leg lifts straight behind you.',
      'Drive your hip forward to stand back up. Finish one leg, then switch.',
    ],
    cue: 'Keep both hips facing the floor.',
  },
  {
    id: 'incline-fly',
    name: 'Incline fly',
    level: 'advanced',
    area: 'Chest',
    muscles: ['chest', 'frontDelts'],
    bench: 'incline',
    reps: 10,
    steps: [
      'Lie back with the dumbbells straight up over your upper chest, palms facing each other.',
      'With your elbows slightly bent, open your arms wide until you feel a stretch in your chest.',
      'Bring them back together along the same arc.',
    ],
    cue: 'Keep the bend in your elbows fixed.',
  },
  {
    id: 'decline-fly',
    name: 'Decline fly',
    level: 'advanced',
    area: 'Chest',
    muscles: ['chest'],
    bench: 'decline',
    reps: 10,
    steps: [
      'Hook your legs under the pads and lie back with the dumbbells over your chest, palms facing each other.',
      'With your elbows slightly bent, open your arms wide until you feel a stretch in your chest.',
      'Bring them back together along the same arc.',
    ],
    cue: 'Go lighter than on the flat bench.',
  },
  {
    id: 'incline-row',
    name: 'Incline row',
    level: 'advanced',
    area: 'Back',
    muscles: ['upperBack', 'lats', 'biceps'],
    bench: 'incline',
    steps: [
      'Lie face down on the bench with your chest on the pad and the dumbbells hanging straight down.',
      'Pull them toward your hips, elbows close to your body.',
      'Squeeze your shoulder blades together, then lower slowly.',
    ],
    cue: 'Keep your chest on the pad.',
  },
  {
    id: 'incline-y-raise',
    name: 'Incline Y-raise',
    level: 'advanced',
    area: 'Back',
    muscles: ['traps', 'rearDelts', 'upperBack'],
    bench: 'incline',
    reps: 12,
    steps: [
      'Lie face down on the bench with your chest on the pad and the dumbbells hanging straight down.',
      'Raise your arms up and forward into a Y shape, thumbs up.',
      'Pause, then lower slowly.',
    ],
    cue: 'Use your lightest weight. This one is hard.',
  },
  {
    id: 'push-press',
    name: 'Push press',
    level: 'advanced',
    area: 'Shoulders',
    muscles: ['frontDelts', 'sideDelts', 'triceps', 'quads'],
    steps: [
      'Stand tall with the dumbbells at shoulder height.',
      'Dip your knees a little, then drive up fast and press the dumbbells overhead.',
      'Lower them slowly back to your shoulders.',
    ],
    cue: 'The push starts in your legs, not your arms.',
  },
  {
    id: 'zottman-curl',
    name: 'Zottman curl',
    level: 'advanced',
    area: 'Biceps',
    muscles: ['biceps', 'forearms'],
    steps: [
      'Stand tall with a dumbbell in each hand, palms facing forward.',
      'Curl them up toward your shoulders, then turn your palms to face down.',
      'Lower slowly with your palms down, then turn them back at the bottom.',
    ],
    cue: 'Lower slowly. That is the hard half.',
  },
  {
    id: 'tate-press',
    name: 'Tate press',
    level: 'advanced',
    area: 'Triceps',
    muscles: ['triceps'],
    bench: 'flat',
    reps: 10,
    steps: [
      'Lie on the bench with the dumbbells straight up over your chest, palms facing your feet.',
      'Bend your elbows out to the sides and lower the ends of the dumbbells toward your chest.',
      'Straighten your arms to press them back up.',
    ],
    cue: 'Keep your elbows pointing out and start light.',
  },
  {
    id: 'clean',
    name: 'Clean',
    level: 'advanced',
    area: 'Whole body',
    muscles: ['glutes', 'hamstrings', 'traps', 'quads'],
    steps: [
      'Push your hips back with a flat back so the dumbbells hang just above your knees.',
      'Drive your hips forward fast and pull the dumbbells up close to your body.',
      'Turn your elbows under and catch them at your shoulders with soft knees, then stand.',
    ],
    cue: 'The power comes from your hips, not your arms.',
  },
  {
    id: 'one-arm-snatch',
    name: 'One-arm snatch',
    level: 'advanced',
    area: 'Whole body',
    muscles: ['glutes', 'hamstrings', 'traps', 'sideDelts'],
    perSide: 'arm',
    reps: 6,
    steps: [
      'Squat with a flat back and take the dumbbell on the floor between your feet in one hand.',
      'Drive up fast and pull the dumbbell close to your body.',
      'Punch it straight overhead in one movement, then lower it. Finish one arm, then switch.',
    ],
    cue: 'Make sure you have clear space above you.',
  },
  {
    id: 'burpee',
    name: 'Dumbbell burpee',
    level: 'advanced',
    area: 'Whole body',
    muscles: ['quads', 'chest', 'abs', 'glutes'],
    steps: [
      'Squat down and place the dumbbells on the floor, keeping hold of them.',
      'Jump or step your feet back into a push-up position.',
      'Bring your feet back in and stand up with the dumbbells.',
    ],
    cue: 'Use dumbbells that will not roll.',
  },
];

const BY_ID = new Map(EXERCISES.map(e => [e.id, e]));

export function exerciseById(id: string): Exercise {
  const found = BY_ID.get(id);
  if (!found) {
    throw new Error(`Unknown exercise: ${id}`);
  }
  return found;
}
