/**
 * cult.fit's free "Shed It" program, weeks 1 and 2 (coach Vasudha Aggarwal), as listed on its
 * public page: one 30-minute session a day, day 7 of each week is rest. Each exercise points to a
 * single-exercise tutorial on cult.fit's official YouTube channel (@cult.official) when it has
 * one, and otherwise to another YouTube channel's video whose title names the same exercise.
 * Only exact matches are linked: `video: null` means no exact video was found.
 */

/**
 * `cult`: a tutorial on cult.fit's own channel.
 * `youtube`: another channel's video of the same exercise.
 */
export type ShedItVideo = { youtubeId: string; source: 'cult' | 'youtube' };
export type ShedItExercise = { name: string; video: ShedItVideo | null };
export type ShedItBlock = {
  kind: 'circuit' | 'tabata';
  /** Seconds of work and rest, when the program gives them. */
  workSec?: number;
  restSec?: number;
  exercises: ShedItExercise[];
};
export type ShedItFocus = 'upper' | 'lower' | 'full' | 'rest';
export type ShedItDay = {
  week: number;
  day: number;
  focus: ShedItFocus;
  /** cult.fit's own session name, e.g. Shedit_01. Rest days have none. */
  session?: string;
  minutes?: number;
  blocks: ShedItBlock[];
};

export const SHED_IT_COACH = 'Vasudha Aggarwal';
export const SHED_IT_CHANNEL = '@cult.official';

const v = (youtubeId: string): ShedItVideo => ({ youtubeId, source: 'cult' });
const yt = (youtubeId: string): ShedItVideo => ({ youtubeId, source: 'youtube' });
const ex = (name: string, video: ShedItVideo | null): ShedItExercise => ({ name, video });
const circuit = (exercises: ShedItExercise[], workSec = 30, restSec = 15): ShedItBlock => ({
  kind: 'circuit',
  workSec,
  restSec,
  exercises,
});
const tabata = (exercises: ShedItExercise[]): ShedItBlock => ({ kind: 'tabata', exercises });
const session = (
  week: number,
  day: number,
  focus: Exclude<ShedItFocus, 'rest'>,
  code: string,
  blocks: ShedItBlock[],
): ShedItDay => ({ week, day, focus, session: code, minutes: 30, blocks });
const rest = (week: number, day: number): ShedItDay => ({ week, day, focus: 'rest', blocks: [] });

/** Tutorials on @cult.official, by YouTube video id. */
const VID = {
  highPlankHold: '5rGrXCFvfiY',
  highPlankJacks: 'cYsxfLckmPg',
  highPlankKneeToElbow: '1sEjgPp-rDA',
  beastWalk: 'FUTtQsZMS_o',
  jumpingJacks: 'CWpmIW6l-YA',
  jumpingTs: 'w8uKE2bHixY',
  gluteBridge: 'Vzy7WrsK58g',
  gluteBridgeSingleLeg: 'Iz7SI8-Btlo',
  squat: 'NGttLyYktTw',
  lunge: 'TuVdrUPjgM0',
  lateralLunge: '-RliCJhhzSg',
  curtsyLunge: 'FCnOtNsWUZk',
  frogJump: 'uwm2bTdNNGc',
  kneePushUp: 'lWuHbFQ1Om8',
  handReleasePushUp: 'mFj0t8tDsks',
  bicycleCrunch: 'EjgqioOfJPU',
  hollowHold: 'SYYWi48bSqg',
  mountainClimber: 'MRm2p9qpQM0',
  skipping: 'ztHM6z-DZcg',
  singleLegDeadlift: '9Mv1h6b_7cY',
  footFires: '8xtPAn1SZRM',
  birdDog: 'QH_I-J1MqEs',
  cobraToMountain: '6qilWev38eU',
} as const;

export const SHED_IT_DAYS: ShedItDay[] = [
  session(1, 1, 'upper', 'Shedit_01', [
    circuit([
      ex('High Plank Hold', v(VID.highPlankHold)),
      ex('Beast Hold Shoulder Taps', yt('JvLGShcNw6M')),
      ex('Cobra to Mountain', v(VID.cobraToMountain)),
    ]),
    circuit([
      ex('Step Jacks', yt('1FkE7RdRpVQ')),
      ex('Cardio Punches', yt('GBZdlrabHa0')),
      ex('High Plank Jacks', v(VID.highPlankJacks)),
    ]),
  ]),
  session(1, 2, 'lower', 'Shedit_02', [
    circuit([
      ex('Glute Bridges', v(VID.gluteBridge)),
      ex('Bodyweight Squats', v(VID.squat)),
      ex('Lateral Lunges', v(VID.lateralLunge)),
    ]),
    circuit([
      ex('Step Crossover Jacks', null),
      ex('Halo Slams', yt('jpTCKE-km0Y')),
      ex('1.5 Squats', yt('J2fj1N8oc7s')),
    ]),
  ]),
  session(1, 3, 'full', 'Shedit_03', [
    circuit([
      ex('Split Squat Left', yt('qtblVwEz2a8')),
      ex('Split Squat Right', yt('qtblVwEz2a8')),
      ex('Step Sprawl', yt('Cha5jJ23Rjc')),
    ]),
    circuit([
      ex('Step Froggers', null),
      ex('Double Hops to Back Pedal', null),
      ex('Knee Down Half Push-ups', yt('nZk1G_raUw0')),
    ]),
  ]),
  session(1, 4, 'upper', 'Shedit_04', [
    circuit([
      ex('Knee Down Hand Release Push-up', yt('Avrpm2gYOQs')),
      ex('Jumping Ts', v(VID.jumpingTs)),
      ex('Half Crunches', yt('bN9PjicAAw0')),
    ]),
    circuit([
      ex('Beast Hold Renegade Rows', yt('AJvXW825SrI')),
      ex('Bodyweight Skipping', v(VID.skipping)),
      ex('Lateral Shuffle with Floor Touch', yt('IC-7OGpydyM')),
    ]),
  ]),
  session(1, 5, 'lower', 'Shedit_05', [
    circuit([
      ex('Prisoner Good Mornings', yt('ch-J0ezviQw')),
      ex('Reverse Lunges', yt('BRJMem4Zick')),
      ex('Dolphin Plank', yt('yvX3srDp6dE')),
    ]),
    circuit([
      ex('Foot Fires', v(VID.footFires)),
      ex('Mountain Climbers', v(VID.mountainClimber)),
      ex('Bodyweight Squats', v(VID.squat)),
      ex('Jumping Jacks', v(VID.jumpingJacks)),
    ]),
  ]),
  session(1, 6, 'full', 'Shedit_06', [
    circuit([
      ex('Bodyweight Squats', v(VID.squat)),
      ex('Step Sprawls', yt('Cha5jJ23Rjc')),
      ex('High Plank Knee to Elbow', v(VID.highPlankKneeToElbow)),
      ex('Beast Walk', v(VID.beastWalk)),
    ]),
    circuit([
      ex('Lateral Shuffle with Floor Touch', yt('IC-7OGpydyM')),
      ex('Fire Hydrants', yt('174a8ctz1yI')),
    ]),
  ]),
  rest(1, 7),
  session(2, 1, 'upper', 'Shedit_07', [
    circuit([
      ex('Lateral Plank Walks', yt('9XMy6LDsHSU')),
      ex('Knee Down Push-ups', v(VID.kneePushUp)),
      ex('Cross Climbers', yt('ImwNRXMZddI')),
      ex('Bodyweight Ground to Overhead', null),
    ]),
    tabata([ex('Skipping', v(VID.skipping))]),
  ]),
  session(2, 2, 'lower', 'Shedit_08', [
    circuit([
      ex('Curtsy Lunges', v(VID.curtsyLunge)),
      ex('Squat to Step Sprawls', null),
      ex('Reverse Crunch', yt('Avp7Dz3XuNk')),
      ex('Frog Jumps', v(VID.frogJump)),
    ]),
    circuit([ex('Lunge to Squat', yt('veyboJ0cxpg')), ex('Bird Dog', v(VID.birdDog))]),
  ]),
  session(2, 3, 'full', 'Shedit_09', [
    circuit([
      ex('Overhead Lateral Lunges', yt('tT5L7ImtADA')),
      ex('Single Leg Deadlift Left', v(VID.singleLegDeadlift)),
      ex('Single Leg Deadlift Right', v(VID.singleLegDeadlift)),
      ex('Sumo Squat', yt('ksmxuw3JDbQ')),
    ]),
    circuit([ex('Knee Down Push-up to Sprawls', null), ex('Windmill', yt('yPPLoQqEp5M'))]),
  ]),
  session(2, 4, 'upper', 'Shedit_10', [
    circuit([
      ex('Cross Climbers', yt('ImwNRXMZddI')),
      ex('Cardio Punches', yt('GBZdlrabHa0')),
      ex('Hand Release Push-ups', v(VID.handReleasePushUp)),
      ex('Knee Down High Plank to Low Plank', yt('B6WKjq2qck0')),
    ]),
    tabata([ex('Step Half Burpees', yt('0qWpvqA2mHM'))]),
  ]),
  session(2, 5, 'lower', 'Shedit_11', [
    circuit([
      ex('Forward Lunges', v(VID.lunge)),
      ex('Lateral Lunge to Knee Drive Left', yt('tPQ53p6Pt38')),
      ex('Lateral Lunge to Knee Drive Right', yt('tPQ53p6Pt38')),
      ex('Prisoner Squats', yt('UYbsgiiZgao')),
    ]),
    circuit([
      ex('Pulse Squats to Squat Holds', yt('5wDHMNmRMh8')),
      ex('Glute Bridges', v(VID.gluteBridge)),
    ]),
  ]),
  session(2, 6, 'full', 'Shedit_12', [
    circuit([
      ex('Ground to Overhead', null),
      ex('Glute Bridge Single Leg', v(VID.gluteBridgeSingleLeg)),
      ex('Plank Rows', yt('Kaxz34Yzz-Y')),
      ex('Bicycle Crunches', v(VID.bicycleCrunch)),
    ]),
    circuit([ex('Foot Fires', v(VID.footFires)), ex('Hollow Hold', v(VID.hollowHold))], 20, 10),
  ]),
  rest(2, 7),
];

export const SHED_IT_WEEKS = [1, 2] as const;

export function shedItDay(week: number, day: number): ShedItDay | undefined {
  return SHED_IT_DAYS.find(d => d.week === week && d.day === day);
}

/** Every exercise of a day that has a video, in order, with its block and position. */
export function shedItPlaylist(day: ShedItDay) {
  return day.blocks.flatMap((block, b) =>
    block.exercises
      .map((exercise, i) => ({ exercise, block: b, index: i }))
      .filter(item => item.exercise.video !== null),
  );
}
