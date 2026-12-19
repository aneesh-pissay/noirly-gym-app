/**
 * cult.fit's free "Shed It" program, weeks 1 and 2 (coach Vasudha Aggarwal), as listed on its
 * public page: one 30-minute session a day, day 7 of each week is rest. Each exercise points to a
 * tutorial on cult.fit's official YouTube channel (@cult.official). The Shed It sessions
 * themselves aren't on YouTube, so every video is one of the channel's single-exercise tutorials.
 * `exact: false` marks the closest tutorial for a variation the channel has no video of, and
 * `video: null` means the channel has no tutorial for it at all.
 */

export type ShedItVideo = { youtubeId: string; exact: boolean };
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

const v = (youtubeId: string): ShedItVideo => ({ youtubeId, exact: true });
const near = (youtubeId: string): ShedItVideo => ({ youtubeId, exact: false });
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
  plankToLowPlank: 'BT949AcKCEw',
  beastHold: 'unSi5MmEsEc',
  beastWalk: 'FUTtQsZMS_o',
  jumpingJacks: 'CWpmIW6l-YA',
  jumpingTs: 'w8uKE2bHixY',
  cardioPunches: 'Hmsw-6SrP2c',
  gluteBridge: 'Vzy7WrsK58g',
  gluteBridgeSingleLeg: 'Iz7SI8-Btlo',
  squat: 'NGttLyYktTw',
  sumoSquat: '6L7KFAN5MCE',
  squatHold: 'YesXHLW1PVM',
  splitSquat: '6StOrAqlFC0',
  lunge: 'TuVdrUPjgM0',
  lateralLunge: '-RliCJhhzSg',
  curtsyLunge: 'FCnOtNsWUZk',
  burpee: 'xQdyIrSSFnE',
  frogJump: 'uwm2bTdNNGc',
  kneePushUp: 'lWuHbFQ1Om8',
  kneeHalfPushUp: 'Fh8QVn_GPjk',
  handReleasePushUp: 'mFj0t8tDsks',
  crunch: '9T4WQGlKCRk',
  bicycleCrunch: 'EjgqioOfJPU',
  hollowHold: 'SYYWi48bSqg',
  mountainClimber: 'MRm2p9qpQM0',
  skipping: 'ztHM6z-DZcg',
  singleLegDeadlift: '9Mv1h6b_7cY',
  goodMorning: '8w3536xkGJg',
  footFires: '8xtPAn1SZRM',
  birdDog: 'QH_I-J1MqEs',
  kettlebellWindmill: 'mhms8drGTVM',
} as const;

export const SHED_IT_DAYS: ShedItDay[] = [
  session(1, 1, 'upper', 'Shedit_01', [
    circuit([
      ex('High Plank Hold', v(VID.highPlankHold)),
      ex('Beast Hold Shoulder Taps', near(VID.beastHold)),
      ex('Cobra to Mountain', null),
    ]),
    circuit([
      ex('Step Jacks', near(VID.jumpingJacks)),
      ex('Cardio Punches', near(VID.cardioPunches)),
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
      ex('Step Crossover Jacks', near(VID.jumpingJacks)),
      ex('Halo Slams', null),
      ex('1.5 Squats', near(VID.squat)),
    ]),
  ]),
  session(1, 3, 'full', 'Shedit_03', [
    circuit([
      ex('Split Squat Left', near(VID.splitSquat)),
      ex('Split Squat Right', near(VID.splitSquat)),
      ex('Step Sprawl', near(VID.burpee)),
    ]),
    circuit([
      ex('Step Froggers', near(VID.frogJump)),
      ex('Double Hops to Back Pedal', null),
      ex('Knee Down Half Push-ups', near(VID.kneeHalfPushUp)),
    ]),
  ]),
  session(1, 4, 'upper', 'Shedit_04', [
    circuit([
      ex('Knee Down Hand Release Push-up', near(VID.handReleasePushUp)),
      ex('Jumping Ts', v(VID.jumpingTs)),
      ex('Half Crunches', near(VID.crunch)),
    ]),
    circuit([
      ex('Beast Hold Renegade Rows', near(VID.beastHold)),
      ex('Bodyweight Skipping', v(VID.skipping)),
      ex('Lateral Shuffle with Floor Touch', null),
    ]),
  ]),
  session(1, 5, 'lower', 'Shedit_05', [
    circuit([
      ex('Prisoner Good Mornings', near(VID.goodMorning)),
      ex('Reverse Lunges', v(VID.lunge)),
      ex('Dolphin Plank', null),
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
      ex('Step Sprawls', near(VID.burpee)),
      ex('High Plank Knee to Elbow', v(VID.highPlankKneeToElbow)),
      ex('Beast Walk', v(VID.beastWalk)),
    ]),
    circuit([ex('Lateral Shuffle with Floor Touch', null), ex('Fire Hydrants', null)]),
  ]),
  rest(1, 7),
  session(2, 1, 'upper', 'Shedit_07', [
    circuit([
      ex('Lateral Plank Walks', null),
      ex('Knee Down Push-ups', v(VID.kneePushUp)),
      ex('Cross Climbers', near(VID.mountainClimber)),
      ex('Bodyweight Ground to Overhead', null),
    ]),
    tabata([ex('Skipping', v(VID.skipping))]),
  ]),
  session(2, 2, 'lower', 'Shedit_08', [
    circuit([
      ex('Curtsy Lunges', v(VID.curtsyLunge)),
      ex('Squat to Step Sprawls', near(VID.burpee)),
      ex('Reverse Crunch', near(VID.crunch)),
      ex('Frog Jumps', v(VID.frogJump)),
    ]),
    circuit([ex('Lunge to Squat', null), ex('Bird Dog', v(VID.birdDog))]),
  ]),
  session(2, 3, 'full', 'Shedit_09', [
    circuit([
      ex('Overhead Lateral Lunges', near(VID.lateralLunge)),
      ex('Single Leg Deadlift Left', v(VID.singleLegDeadlift)),
      ex('Single Leg Deadlift Right', v(VID.singleLegDeadlift)),
      ex('Sumo Squat', v(VID.sumoSquat)),
    ]),
    circuit([
      ex('Knee Down Push-up to Sprawls', near(VID.kneePushUp)),
      ex('Windmill', near(VID.kettlebellWindmill)),
    ]),
  ]),
  session(2, 4, 'upper', 'Shedit_10', [
    circuit([
      ex('Cross Climbers', near(VID.mountainClimber)),
      ex('Cardio Punches', near(VID.cardioPunches)),
      ex('Hand Release Push-ups', v(VID.handReleasePushUp)),
      ex('Knee Down High Plank to Low Plank', near(VID.plankToLowPlank)),
    ]),
    tabata([ex('Step Half Burpees', near(VID.burpee))]),
  ]),
  session(2, 5, 'lower', 'Shedit_11', [
    circuit([
      ex('Forward Lunges', v(VID.lunge)),
      ex('Lateral Lunge to Knee Drive Left', near(VID.lateralLunge)),
      ex('Lateral Lunge to Knee Drive Right', near(VID.lateralLunge)),
      ex('Prisoner Squats', near(VID.squat)),
    ]),
    circuit([
      ex('Pulse Squats to Squat Holds', near(VID.squatHold)),
      ex('Glute Bridges', v(VID.gluteBridge)),
    ]),
  ]),
  session(2, 6, 'full', 'Shedit_12', [
    circuit([
      ex('Ground to Overhead', null),
      ex('Glute Bridge Single Leg', v(VID.gluteBridgeSingleLeg)),
      ex('Plank Rows', null),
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
