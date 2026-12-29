import { addDays, addMonths, dayName, listDays, monthWeeks, weekdayOf, weekOf } from '../dates';
import { FOCUSES, fitWorkout, GOALS, MINUTES } from '../fit';
import {
  afterFinishing,
  daysOf,
  lineUp,
  remindersFor,
  REST,
  spread,
  startAnswers,
  TRAIN,
  withAnswers,
  type Answers,
  type History,
  type Plan,
} from '../schedule';
import { LEVELS, minutesFor, setsFor, workoutById, WORKOUTS } from '../workouts';

const MON = '2026-12-28';
const [, TUE, WED, THU, FRI, SAT, SUN] = weekOf(MON);
const NEXT_MON = addDays(MON, 7);
const answers: Answers = { ...startAnswers('beginner'), days: [0, 2, 4] };
const plan: Plan = withAnswers(null, answers, MON);
const line = lineUp(answers, 10);
const show = (p: Plan, h: History, today: string, from = MON, to = SUN) =>
  daysOf(p, h, today, from, to).map(d => d.workouts[0] ?? d.kind);

test('dates', () => {
  expect(weekdayOf(MON)).toBe(0);
  expect(weekOf(THU)).toEqual([MON, TUE, WED, THU, FRI, SAT, SUN]);
  expect(SUN).toBe('2027-01-03');
  expect(addMonths('2026-12', 1)).toBe('2027-01');
  expect(monthWeeks('2027-02')).toHaveLength(4);
  expect(monthWeeks('2026-12')[0]).toEqual([
    null,
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-05',
    '2026-12-06',
  ]);
  expect([dayName(MON, MON), dayName(TUE, MON), dayName(SUN, MON), dayName(NEXT_MON, MON)]).toEqual(
    ['Today', 'Tomorrow', 'Sunday', 'Monday 4 January'],
  );
  expect(listDays([4, 0, 2])).toBe('Mon, Wed and Fri');
});

test('training days take the next workouts in line, other days are rest', () => {
  expect(show(plan, {}, MON)).toEqual([line[0], 'rest', line[1], 'rest', line[2], 'rest', 'rest']);
});

test('a missed workout moves to the next training day and the rest shift along', () => {
  expect(show(plan, {}, TUE)).toEqual(['missed', 'rest', line[0], 'rest', line[1], 'rest', 'rest']);
  expect(show(plan, {}, SAT, SAT, NEXT_MON)).toEqual(['rest', 'rest', line[0]]);
});

test('finishing the next workout moves the plan on, another workout does not', () => {
  const after = afterFinishing(plan, line[0]);
  expect(after.position).toBe(1);
  expect(show(after, { [MON]: [line[0]] }, MON, MON, WED)).toEqual([line[0], 'rest', line[1]]);
  expect(daysOf(after, { [MON]: [line[0]] }, MON, MON, MON)[0].kind).toBe('done');
  expect(afterFinishing(plan, 'beginner-core')).toBe(plan);
});

test('a day can be made rest, training or another workout, and nothing is lost', () => {
  const change = (changes: Plan['changes']) => ({ ...plan, changes });
  expect(show(change({ [MON]: REST }), {}, MON)).toEqual([
    'rest',
    'rest',
    line[0],
    'rest',
    line[1],
    'rest',
    'rest',
  ]);
  expect(show(change({ [TUE]: TRAIN }), {}, MON).slice(0, 3)).toEqual([line[0], line[1], line[2]]);
  const core = change({ [MON]: 'beginner-core' });
  expect(show(core, {}, MON).slice(0, 3)).toEqual(['beginner-core', 'rest', line[0]]);
  // Missed, it comes first; done later, it is gone.
  expect(show(core, {}, TUE).slice(0, 5)).toEqual([
    'missed',
    'rest',
    'beginner-core',
    'rest',
    line[0],
  ]);
  expect(show(core, { [WED]: ['beginner-core'] }, THU, FRI, FRI)).toEqual([line[0]]);
});

test('new answers keep the place in the plan unless the order changes', () => {
  const going = { ...plan, position: 4 };
  expect(withAnswers(going, { ...answers, minutes: 20, remindAt: 60 }, WED)).toMatchObject({
    position: 4,
    since: MON,
  });
  expect(withAnswers(going, { ...answers, days: [1, 3, 5] }, WED)).toMatchObject({
    position: 4,
    since: WED,
  });
  expect(withAnswers(going, { ...answers, focus: ['arms'] }, WED).position).toBe(0);
});

test('the same body part does not come on neighbouring days when that can be avoided', () => {
  expect(spread(['push', 'legs', 'pull', 'chest'])).toEqual(['push', 'legs', 'chest', 'pull']);
  const six = spread(['push', 'pull', 'legs', 'push', 'pull', 'legs']);
  six.forEach((t, i) => expect(t).not.toBe(six[(i + 1) % 6]));
});

test('every set of answers gives a plan, and the focus comes up in it', () => {
  LEVELS.forEach(({ id: level }) =>
    [1, 2, 3, 4, 5, 6, 7].forEach(n =>
      [[], ...FOCUSES.map(f => [f]), [FOCUSES[0], FOCUSES[3]]].forEach(focus => {
        const days = [0, 1, 2, 3, 4, 5, 6].slice(0, n);
        const types = lineUp({ ...answers, level, days, focus }, n * 2).map(
          id => workoutById(id).type,
        );
        expect(types).toHaveLength(n * 2);
        focus.forEach(f => n > 2 && expect(types).toContain(f));
      }),
    ),
  );
});

test('workouts are fitted to the time and goal', () => {
  const short: string[] = [];
  WORKOUTS.filter(w => !w.noWeights).forEach(w =>
    GOALS.forEach(({ id: goal }) =>
      MINUTES.forEach(minutes =>
        [[], [FOCUSES[3]]].forEach(focus => {
          const fitted = fitWorkout(w, { goal, minutes, focus });
          const label = `${w.id} ${goal} ${minutes}: ${minutesFor(fitted)}`;
          expect(new Set(fitted.exercises).size).toBe(fitted.exercises.length);
          expect(fitted.exercises.length).toBeGreaterThanOrEqual(2);
          expect(setsFor(fitted)).toBeGreaterThanOrEqual(2);
          if (minutesFor(fitted) > minutes) {
            throw new Error(`Too long: ${label}`);
          }
          if (minutesFor(fitted) < minutes * 0.6) {
            short.push(label);
          }
        }),
      ),
    ),
  );
  expect(short).toEqual([]);
});

test('a whole-body day gets a second exercise for the focus', () => {
  const fitted = fitWorkout(workoutById('beginner-a'), {
    goal: 'muscle',
    minutes: 60,
    focus: ['core'],
  });
  const core = new Set(workoutById('beginner-core').exercises);
  expect(fitted.exercises.some(id => core.has(id))).toBe(true);
});

test('reminders are only for training days, and name the workout that is next by then', () => {
  expect(remindersFor(plan, {}, MON)).toEqual([]);
  const reminded = withAnswers(plan, { ...answers, remindAt: 18 * 60 + 5 }, MON);
  const all = remindersFor(reminded, {}, MON);
  expect(all.slice(0, 3).map(r => r.at)).toEqual([`${MON}T18:05`, `${WED}T18:05`, `${FRI}T18:05`]);
  expect(new Set(all.map(r => r.text)).size).toBe(1);
  expect(remindersFor(reminded, { [MON]: [line[0]] }, MON)[0].at).toBe(`${WED}T18:05`);
});
