import { setupTestDb } from '../../../test/sqljsExecutor';
import { buildCatalog } from '@/domain/catalog';
import { listExerciseId, pruneCatalog, seedCatalog, wgExerciseId } from '../seed/seedCatalog';
import { removeStarterRoutinesOnce } from '../seed/seedRoutines';
import { kv } from '@/storage/kv';
import { getDb } from '../index';
import { exercises } from '../schema';
import * as exercisesRepo from '../repos/exercises';
import * as routinesRepo from '../repos/routines';
import * as sessionsRepo from '../repos/sessions';
import * as statsRepo from '../repos/stats';
import * as bodyWeightRepo from '../repos/bodyWeight';
import * as journalRepo from '../repos/journal';

jest.mock('@/storage/kv', () => {
  const store = new Map<string, unknown>();
  return {
    kv: {
      getNumber: (k: string) => store.get(k),
      getBoolean: (k: string) => store.get(k),
      getString: (k: string) => store.get(k),
      set: (k: string, v: unknown) => store.set(k, v),
    },
    getJson: (_k: string, f: unknown) => f,
    setJson: jest.fn(),
  };
});

const BENCH = wgExerciseId('exercise-dumbbell-bench-press');
const CURL = wgExerciseId('exercise-bicep-curl');

beforeEach(async () => {
  await setupTestDb();
  await seedCatalog(buildCatalog());
});

describe('catalog seeding', () => {
  it('seeds every exercise once and is idempotent', async () => {
    const all = await exercisesRepo.listExercises();
    expect(all.length).toBe(buildCatalog().length);
    expect(await seedCatalog(buildCatalog())).toBe(0);
  });

  it('round-trips JSON and boolean columns', async () => {
    const e = await exercisesRepo.getExercise(BENCH);
    expect(e).toMatchObject({ name: 'Dumbbell Bench Press', benchType: 'flat', isFloor: false });
    expect(e!.primaryMuscles).toEqual(['chest']);
    expect(e!.equipment).toEqual(['Dumbbell', 'Bench']);
  });

  it('holds exactly the exercise list, with art links and a placeholder for the rest', async () => {
    const all = await exercisesRepo.listExercises();
    expect(all).toHaveLength(299);
    expect(all.every(e => e.equipment.includes('Dumbbell'))).toBe(true);
    const plain = await exercisesRepo.getExercise(listExerciseId('dumbbell-zottman-curl'));
    expect(plain).toMatchObject({ name: 'Dumbbell Zottman Curl', primaryMuscles: ['biceps'] });
  });

  it('removes exercises that left the list and archives ones with history', async () => {
    const db = getDb();
    const old = (id: string, name: string) => ({
      id,
      source: 'wg' as const,
      name,
      equipment: ['Barbell'],
      primaryMuscles: ['chest'],
      secondaryMuscles: [],
    });
    await db
      .insert(exercises)
      .values([old('wg:old-a', 'Barbell Bench'), old('wg:old-b', 'Leg Press')]);
    await routinesRepo.createRoutine({
      name: 'Old',
      items: [{ exerciseId: 'wg:old-a', targetSets: 3, reps: 5, restSec: 120 }],
    });
    expect(await pruneCatalog(buildCatalog())).toEqual({ deleted: 1, archived: 1 });
    expect(await exercisesRepo.getExercise('wg:old-b')).toBeUndefined();
    expect(await exercisesRepo.getExercise('wg:old-a')).toMatchObject({ archived: true });
    expect((await exercisesRepo.listExercises()).some(e => e.id === 'wg:old-a')).toBe(false);
  });
});

describe('custom exercises', () => {
  it('creates, edits, archives and attaches media', async () => {
    const id = await exercisesRepo.createCustomExercise({
      name: ' Landmine Row ',
      equipment: ['Barbell'],
      primaryMuscles: ['lats'],
      secondaryMuscles: ['lats', 'biceps'],
      isUnilateral: false,
      isFloor: false,
      benchType: 'none',
    });
    let e = await exercisesRepo.getExercise(id);
    expect(e).toMatchObject({
      name: 'Landmine Row',
      source: 'custom',
      secondaryMuscles: ['biceps'],
    });
    await exercisesRepo.setCustomMedia(id, { uri: 'file:///x.jpg', type: 'image' });
    await exercisesRepo.setArchived(id, true);
    e = await exercisesRepo.getExercise(id);
    expect(e).toMatchObject({ customMediaUri: 'file:///x.jpg', archived: true });
    expect((await exercisesRepo.listExercises()).some(x => x.id === id)).toBe(false);
  });
});

describe('routines', () => {
  it('removes starter routines from earlier builds once and keeps your own', async () => {
    kv.set('starterRoutines.removed', false);
    const item = { exerciseId: CURL, targetSets: 3, reps: 10, restSec: 60 };
    await routinesRepo.createRoutine({ name: 'Push', items: [item] }, { isStarter: true });
    const mine = await routinesRepo.createRoutine({ name: 'Mine', items: [item] });
    await removeStarterRoutinesOnce();
    let list = await routinesRepo.listRoutines();
    expect(list.map(r => r.id)).toEqual([mine]);
    await routinesRepo.createRoutine({ name: 'Later', items: [item] }, { isStarter: true });
    await removeStarterRoutinesOnce();
    list = await routinesRepo.listRoutines();
    expect(list).toHaveLength(2);
    await routinesRepo.deleteRoutine(mine);
    await routinesRepo.deleteStarterRoutines();
  });

  it('creates, updates, duplicates, reorders and deletes', async () => {
    const id = await routinesRepo.createRoutine({
      name: 'Arms',
      items: [{ exerciseId: CURL, targetSets: 3, reps: 12, restSec: 60 }],
    });
    let r = await routinesRepo.getRoutine(id);
    expect(r!.items[0]).toMatchObject({ reps: 12, exerciseName: 'Dumbbell Biceps Curl' });
    await routinesRepo.updateRoutine(id, {
      name: 'Arms day',
      items: [
        { exerciseId: BENCH, targetSets: 2, reps: 6, restSec: 120 },
        { exerciseId: CURL, targetSets: 3, reps: 10, restSec: 60, supersetGroup: 'A' },
      ],
    });
    r = await routinesRepo.getRoutine(id);
    expect(r!.name).toBe('Arms day');
    expect(r!.items.map(i => i.exerciseId)).toEqual([BENCH, CURL]);
    const copy = await routinesRepo.duplicateRoutine(id, 'Arms copy');
    await routinesRepo.reorderRoutines([copy!, id]);
    expect((await routinesRepo.listRoutines()).map(x => x.name)).toEqual(['Arms copy', 'Arms day']);
    await routinesRepo.deleteRoutine(id);
    expect((await routinesRepo.listRoutines()).map(x => x.name)).toEqual(['Arms copy']);
  });
});

describe('live sessions', () => {
  async function routineWithBench() {
    return routinesRepo.createRoutine({
      name: 'Chest',
      items: [{ exerciseId: BENCH, targetSets: 2, reps: 8, restSec: 90 }],
    });
  }

  it('starts from a routine with planned sets and resumes it', async () => {
    const routineId = await routineWithBench();
    const sid = await sessionsRepo.startSession({ routineId, name: 'x', defaultRestSec: 90 });
    expect((await sessionsRepo.getActiveSession())?.id).toBe(sid);
    const d = await sessionsRepo.getSessionDetail(sid);
    expect(d!.name).toBe('Chest');
    expect(d!.slots).toHaveLength(1);
    expect(d!.slots[0].sets.map(s => s.reps)).toEqual([8, 8]);
  });

  it('detects PRs, finishes, summarises and pre-fills the next session', async () => {
    const routineId = await routineWithBench();
    const t0 = 1_700_000_000_000;
    const s1 = await sessionsRepo.startSession({
      routineId,
      name: 'x',
      defaultRestSec: 90,
      now: t0,
    });
    let d = await sessionsRepo.getSessionDetail(s1);
    const [a, b] = d!.slots[0].sets;
    expect(
      (await sessionsRepo.completeSet(a.id, { type: 'normal', weightKg: 20, reps: 10 }, t0 + 1000))
        .isPr,
    ).toBe(true);
    expect(
      (await sessionsRepo.completeSet(b.id, { type: 'normal', weightKg: 20, reps: 9 }, t0 + 2000))
        .isPr,
    ).toBe(false);
    const extra = await sessionsRepo.addSet(d!.slots[0].id);
    expect(extra).toBeTruthy();
    const summary = await sessionsRepo.finishSession(s1, t0 + 3_600_000);
    expect(summary).toMatchObject({
      workingSets: 2,
      volumeKg: 380,
      prCount: 1,
      durationMs: 3_600_000,
    });
    expect(summary!.regionSets.chest).toBe(2);
    d = await sessionsRepo.getSessionDetail(s1);
    expect(d!.slots[0].sets).toHaveLength(2); // unticked extra set dropped
    expect(await sessionsRepo.getActiveSession()).toBeUndefined();

    const s2 = await sessionsRepo.startSession({
      routineId,
      name: 'x',
      defaultRestSec: 90,
      now: t0 + 86_400_000,
    });
    const d2 = await sessionsRepo.getSessionDetail(s2);
    expect(d2!.slots[0].sets.map(s => [s.weightKg, s.reps])).toEqual([
      [20, 10],
      [20, 9],
    ]);
    const pr = await sessionsRepo.completeSet(
      d2!.slots[0].sets[0].id,
      { type: 'normal', weightKg: 22.5, reps: 10 },
      t0 + 86_401_000,
    );
    expect(pr.kinds).toEqual(['e1rm', 'repMax']);
    await sessionsRepo.finishSession(s2, t0 + 86_500_000);

    const list = await sessionsRepo.listSessions();
    expect(list.map(s => s.id)).toEqual([s2, s1]);
    expect(list[1]).toMatchObject({ workingSets: 2, volumeKg: 380, prCount: 1, exerciseCount: 1 });

    const history = await statsRepo.exerciseHistory(BENCH);
    expect(history.map(h => h.topWeightKg)).toEqual([20, 22.5]);
    const board = await statsRepo.prBoard();
    expect(board[0].snapshot.bestWeightAtReps[10]).toBe(22.5);
    const volume = await statsRepo.muscleVolumeSince(t0);
    expect(volume.chest).toBe(3);
  });

  it('starts empty, adds exercises, and discards', async () => {
    const sid = await sessionsRepo.startSession({ name: 'Quick', defaultRestSec: 90 });
    const slot = await sessionsRepo.addExerciseToSession(sid, CURL, { restSec: 60, sets: 1 });
    const d = await sessionsRepo.getSessionDetail(sid);
    expect(d!.slots[0].id).toBe(slot);
    await sessionsRepo.discardSession(sid);
    expect(await sessionsRepo.getSessionDetail(sid)).toBeUndefined();
  });

  it('recomputes PR flags after editing history', async () => {
    const sid = await sessionsRepo.startSession({ name: 'Q', defaultRestSec: 90 });
    await sessionsRepo.addExerciseToSession(sid, CURL, { restSec: 60, sets: 2 });
    const d = await sessionsRepo.getSessionDetail(sid);
    const [a, b] = d!.slots[0].sets;
    await sessionsRepo.completeSet(a.id, { type: 'normal', weightKg: 10, reps: 10 }, 1000);
    await sessionsRepo.completeSet(b.id, { type: 'normal', weightKg: 12, reps: 10 }, 2000);
    await sessionsRepo.updateSet(a.id, { weightKg: 14 });
    await sessionsRepo.recomputePrFlags(CURL);
    const after = await sessionsRepo.getSessionDetail(sid);
    expect(after!.slots[0].sets.map(s => s.isPr)).toEqual([true, false]);
  });
});

describe('body weight and journal', () => {
  it('keeps one body-weight entry per day', async () => {
    await bodyWeightRepo.logBodyWeight('2026-12-01', 80);
    await bodyWeightRepo.logBodyWeight('2026-12-01', 79.5);
    await bodyWeightRepo.logBodyWeight('2026-11-30', 80.2);
    const rows = await bodyWeightRepo.listBodyWeight();
    expect(rows.map(r => [r.date, r.weightKg])).toEqual([
      ['2026-11-30', 80.2],
      ['2026-12-01', 79.5],
    ]);
  });

  it('saves journal entries with a clamped mood', async () => {
    const id = await journalRepo.saveJournalEntry({
      date: '2026-12-01',
      title: ' ',
      body: 'Felt strong',
      mood: 9,
    });
    let e = await journalRepo.getJournalEntry(id);
    expect(e).toMatchObject({ title: null, mood: 5, body: 'Felt strong' });
    await journalRepo.saveJournalEntry({ date: '2026-12-02', body: 'Edited', mood: 2 }, id);
    e = await journalRepo.getJournalEntry(id);
    expect(e).toMatchObject({ date: '2026-12-02', body: 'Edited', mood: 2 });
    await journalRepo.deleteJournalEntry(id);
    expect(await journalRepo.listJournal()).toEqual([]);
  });
});
