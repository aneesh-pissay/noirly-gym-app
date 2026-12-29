/// <reference types="node" />
import fs from 'fs';
import path from 'path';
import { exerciseById, EXERCISES } from '../exercises';
import { endRest, clock, finishSet, skipExercise, START, type Session } from '../session';
import { CLIPS } from '../videos';
import { warmUpFor, warmUpMinutes, warmUpStage } from '../warmup';
import { LEVELS, minutesFor, planFor, repsText, TYPES, WORKOUTS, workoutsFor } from '../workouts';

const ids = EXERCISES.map(e => e.id);

test('exercise ids are unique and every one is complete', () => {
  expect(new Set(ids).size).toBe(ids.length);
  EXERCISES.forEach(e => {
    expect(e.muscles.length).toBeGreaterThan(0);
    expect(e.steps.length).toBe(3);
    expect(e.cue).toBeTruthy();
  });
});

test('every exercise is used at its own level, and none comes too early', () => {
  const rank = LEVELS.map(l => l.id);
  WORKOUTS.forEach(w => {
    expect(new Set(w.exercises).size).toBe(w.exercises.length);
    w.exercises.forEach(id =>
      expect(rank.indexOf(exerciseById(id).level)).toBeLessThanOrEqual(rank.indexOf(w.level)),
    );
  });
  EXERCISES.filter(e => e.area !== 'Warm-up').forEach(e => {
    const used = workoutsFor(e.level).flatMap(w => w.exercises);
    expect(used).toContain(e.id);
  });
});

test('every level has every type of workout, and a plan', () => {
  expect(new Set(WORKOUTS.map(w => w.id)).size).toBe(WORKOUTS.length);
  LEVELS.forEach(l => {
    TYPES.forEach(t => expect(workoutsFor(l.id, t.id).length).toBeGreaterThan(0));
    planFor(l.id).forEach(w => expect(w.level).toBe(l.id));
  });
});

test('every video belongs to an exercise and its file and still exist', () => {
  const files = fs.readdirSync(path.join(__dirname, '../../assets/exercises'));
  Object.keys(CLIPS).forEach(id => {
    expect(ids).toContain(id);
    expect(files).toEqual(
      expect.arrayContaining([`${id}-dark.mp4`, `${id}-light.mp4`, `${id}-still.webp`]),
    );
  });
  expect(files.length).toBe(Object.keys(CLIPS).length * 3);
});

test('every exercise has a video', () => {
  const missing = EXERCISES.filter(e => !CLIPS[e.id]);
  expect(missing.map(e => e.id)).toEqual([]);
});

test('every workout has its own short warm-up, and every warm-up move is used', () => {
  const used = new Set(WORKOUTS.flatMap(warmUpFor));
  expect([...used].sort()).toEqual(
    EXERCISES.filter(e => e.area === 'Warm-up')
      .map(e => e.id)
      .sort(),
  );
  WORKOUTS.forEach(w => {
    expect(w.exercises.filter(id => used.has(id))).toEqual([]);
    expect(warmUpMinutes(warmUpFor(w))).toBeLessThanOrEqual(3);
  });
});

test('a warm-up move gives time to get ready, and changes side half way', () => {
  const jack = exerciseById('jumping-jack');
  const thread = exerciseById('thread-the-needle');
  expect(warmUpStage(33, jack)).toEqual({ name: 'ready', seconds: 3 });
  expect(warmUpStage(30, jack)).toEqual({ name: 'move', seconds: 30 });
  expect(warmUpStage(20, thread)).toEqual({ name: 'first', seconds: 5 });
  expect(warmUpStage(15, thread)).toEqual({ name: 'second', seconds: 15 });
});

test('reps and length read well', () => {
  expect(repsText(exerciseById('lunge'), { level: 'intermediate' })).toBe('10 reps each leg');
  expect(repsText(exerciseById('calf-raise'), { level: 'advanced' })).toBe('15 reps');
  expect(repsText(exerciseById('plank'), { level: 'beginner' })).toBe('30 seconds');
  expect(repsText(exerciseById('side-plank'), { level: 'advanced' })).toBe('30 seconds each side');
  WORKOUTS.forEach(w => {
    expect(minutesFor(w)).toBeGreaterThanOrEqual(15);
    expect(minutesFor(w)).toBeLessThanOrEqual(60);
  });
});

test('a session goes set, rest, set and ends after the last set', () => {
  let s: Session = START;
  for (let i = 1; i < 2 * 3; i++) {
    s = finishSet(s, 2, 3);
    expect(s.phase).toBe('rest');
    expect(s.setsDone).toBe(i);
    s = endRest(s);
  }
  expect(s).toEqual({ phase: 'lift', exercise: 1, set: 3, setsDone: 5 });
  expect(finishSet(s, 2, 3)).toMatchObject({ phase: 'done', setsDone: 6 });
});

test('skipping moves on, and skipping the last exercise ends the workout', () => {
  const second = skipExercise({ ...START, set: 2, setsDone: 1 }, 2);
  expect(second).toEqual({ phase: 'lift', exercise: 1, set: 1, setsDone: 1 });
  expect(skipExercise(second, 2).phase).toBe('done');
});

test('clock', () => {
  expect(clock(90)).toBe('1:30');
  expect(clock(4.2)).toBe('0:05');
  expect(clock(-1)).toBe('0:00');
});
