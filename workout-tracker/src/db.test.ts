import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_EXERCISES,
  WorkoutDB,
  addEntry,
  addExercise,
  createWorkout,
  deleteExercise,
  deleteWorkout,
  getLastEntryOutside,
  getLastNote,
  getStartingEntry,
  repeatWorkout,
  getWorkoutByDate,
  getWorkout,
  isPlanned,
  listWorkoutEntries,
  listWorkouts,
  saveWorkoutEntry,
  updateWorkout,
  exportData,
  getLastEntry,
  importData,
  isSaved,
  listSavedWorkouts,
  listEntries,
  listExercises,
  localDate,
  renameExercise,
  setExerciseVideo,
  updateEntry,
  defaultExerciseId,
  exerciseNameKey,
  untracked,
  timestampForDay,
} from './db';

const ms = (weight: number, reps: number) => ({ weight, reps });

let db: WorkoutDB;
let n = 0;

beforeEach(async () => {
  db = new WorkoutDB(`test-${n++}`);
  await db.open();
});

afterEach(async () => {
  await db.delete();
});

async function benchId() {
  return (await db.exercises.where('name').equals('Bench Press').first())!.id;
}

describe('exercises', () => {
  it('seeds default exercises, sorted by name', async () => {
    const list = await listExercises(db);
    expect(list.map((e) => e.name)).toEqual([...DEFAULT_EXERCISES].sort());
  });

  it('adds, rejects duplicates case-insensitively, and renames', async () => {
    const id = await addExercise('  Sissy Squat ', db);
    expect((await db.exercises.get(id))!.name).toBe('Sissy Squat');
    await expect(addExercise('bench press', db)).rejects.toThrow(/already exists/);
    await expect(addExercise('   ', db)).rejects.toThrow(/required/);
    await renameExercise(id, 'Glute Bridge', db);
    expect((await db.exercises.get(id))!.name).toBe('Glute Bridge');
    await expect(renameExercise(id, 'Squat', db)).rejects.toThrow(/already exists/);
  });

  it('sets and clears an exercise\'s own video link', async () => {
    const id = await benchId();
    await setExerciseVideo(id, ' youtube.com/watch?v=abc ', db);
    expect((await db.exercises.get(id))!.videoUrl).toBe('https://youtube.com/watch?v=abc');
    await setExerciseVideo(id, 'https://youtu.be/xyz', db);
    expect((await db.exercises.get(id))!.videoUrl).toBe('https://youtu.be/xyz');
    await expect(setExerciseVideo(id, 'javascript:alert(1)', db)).rejects.toThrow(/web link/);
    await expect(setExerciseVideo(id, 'not a link', db)).rejects.toThrow(/link/);
    expect((await db.exercises.get(id))!.videoUrl).toBe('https://youtu.be/xyz');
    await setExerciseVideo(id, '', db);
    expect((await db.exercises.get(id))!.videoUrl).toBeUndefined();
  });

  it('deleting an exercise removes its entries', async () => {
    const id = await benchId();
    await addEntry({ exerciseId: id, unit: 'lb', ...ms(100, 5) }, db);
    await deleteExercise(id, db);
    expect(await db.exercises.get(id)).toBeUndefined();
    expect(await db.entries.count()).toBe(0);
  });
});

describe('entries', () => {
  it('returns undefined when there is no history', async () => {
    expect(await getLastEntry(await benchId(), db)).toBeUndefined();
  });

  it('stamps entries with the local day and finds the most recent one', async () => {
    const bench = await benchId();
    const squat = (await db.exercises.where('name').equals('Squat').first())!.id;
    const day1 = new Date(2026, 10, 20, 18, 0).getTime();
    const day2 = new Date(2026, 10, 22, 7, 30).getTime();
    await addEntry({ exerciseId: bench, unit: 'lb', ...ms(185, 8), timestamp: day2 }, db);
    await addEntry({ exerciseId: bench, unit: 'lb', ...ms(175, 8), timestamp: day1 }, db);
    await addEntry({ exerciseId: squat, unit: 'lb', ...ms(225, 5), timestamp: day2 + 1000 }, db);

    const last = await getLastEntry(bench, db);
    expect(last).toMatchObject({ ...ms(185, 8), date: '2026-11-22' });
    expect((await listEntries(bench, db)).map((e) => e.weight)).toEqual([185, 175]);
  });

  it('defaults the date to today', async () => {
    const id = await addEntry({ exerciseId: await benchId(), unit: 'kg', ...ms(50, 10) }, db);
    expect((await db.entries.get(id))!.date).toBe(localDate());
  });

  it('stores a different weight and rep count for each set', async () => {
    const id = await addEntry(
      { exerciseId: await benchId(), unit: 'kg', weight: 80, reps: 5 },
      db,
    );
    expect(await db.entries.get(id)).toMatchObject({ weight: 80, reps: 5 });
  });

  it('validates sets', async () => {
    const id = await benchId();
    await expect(addEntry({ exerciseId: id, unit: 'kg', weight: -1, reps: 5 }, db)).rejects.toThrow(/Weight/);
    await expect(addEntry({ exerciseId: id, unit: 'kg', weight: NaN, reps: 5 }, db)).rejects.toThrow(/Weight/);
    await expect(addEntry({ exerciseId: id, unit: 'kg', weight: 10, reps: 0 }, db)).rejects.toThrow(/Reps/);
    await expect(addEntry({ exerciseId: id, unit: 'kg', weight: 10, reps: 1.5 }, db)).rejects.toThrow(/Reps/);
  });

  it('updates an entry', async () => {
    const id = await addEntry({ exerciseId: await benchId(), unit: 'lb', ...ms(100, 5) }, db);
    await updateEntry(id, { weight: 105, reps: 6, notes: ' felt good ' }, db);
    expect(await db.entries.get(id)).toMatchObject({ weight: 105, reps: 6, notes: 'felt good' });
  });
});

describe('backup', () => {
  it('round-trips export and import', async () => {
    await addEntry({ exerciseId: await benchId(), unit: 'lb', ...ms(100, 5) }, db);
    const backup = JSON.parse(JSON.stringify(await exportData(db)));

    const other = new WorkoutDB(`test-${n++}`);
    await other.open();
    const result = await importData(backup, other);
    expect(result).toEqual({ exercises: DEFAULT_EXERCISES.length, entries: 1, workouts: 0 });
    const plain = (rows: object[]) => rows.map((row) => { const { updatedAt: _u, dirty: _d, ...r } = row as Record<string, unknown>; return r; });
    expect(plain(await other.entries.toArray())).toEqual(plain(await db.entries.toArray()));
    await other.delete();
  });

  it('refuses backups from the multi-set version, leaving data untouched', async () => {
    await addEntry({ exerciseId: await benchId(), unit: 'kg', ...ms(80, 5) }, db);
    const v4 = { app: 'workout-tracker', version: 4, exercises: [{ id: 'x', name: 'Squat' }], entries: [], workouts: [] };
    await expect(importData(v4, db)).rejects.toThrow(/older multi-set version/);
    expect(await db.entries.count()).toBe(1);
  });

  it('rejects files that are not backups', async () => {
    await expect(importData({ hello: 'world' }, db)).rejects.toThrow(/not a Workout Tracker backup/);
    expect(await db.exercises.count()).toBe(DEFAULT_EXERCISES.length);
  });
});

async function makeOld(name: string, version: number, stores: Record<string, string>) {
  const old = new Dexie(name);
  old.version(version).stores(stores);
  await old.open();
  return old;
}

describe('upgrade from version 1', () => {
  it('keeps exercises (adding new defaults) and clears the old multi-set history', async () => {
    const name = `test-upgrade-${n++}`;
    const old = await makeOld(name, 1, { exercises: '++id, &name', entries: '++id, exerciseId, date, [exerciseId+timestamp]' });
    const benchId = await old.table('exercises').add({ name: 'Bench Press' });
    await old.table('exercises').add({ name: 'hip thrust' });
    await old.table('exercises').add({ name: 'Zercher Squat' });
    await old.table('entries').add({ exerciseId: benchId, date: '2026-11-20', timestamp: 5, weight: 185, unit: 'lb', reps: 8, sets: 3 });
    old.close();

    const upgraded = new WorkoutDB(name);
    await upgraded.open();
    expect(await getLastEntry(defaultExerciseId('Bench Press')!, upgraded)).toBeUndefined();
    expect(await upgraded.entries.count()).toBe(0);
    const names = (await listExercises(upgraded)).map((e) => e.name.toLowerCase());
    expect(names.filter((x) => x === 'hip thrust')).toHaveLength(1);
    expect(names).toContain('zercher squat');
    expect(names).toHaveLength(DEFAULT_EXERCISES.length + 1);
    await upgraded.delete();
  });
});

describe('upgrade from version 3', () => {
  it('moves exercises to cross-device ids and clears workouts and entries, recording the deletes for sync', async () => {
    const name = `test-upgrade3-${n++}`;
    const old = await makeOld(name, 3, {
      exercises: '++id, &name',
      entries: '++id, exerciseId, date, workoutId, [exerciseId+timestamp]',
      workouts: '++id, &date',
    });
    const bench = (await old.table('exercises').add({ name: 'Bench Press' })) as number;
    const mine = (await old.table('exercises').add({ name: 'Cable Crunch' })) as number;
    const w1 = await old.table('workouts').add({ date: '2026-11-01', exerciseIds: [bench, mine], createdAt: 1, name: 'A' });
    await old.table('entries').add({ exerciseId: mine, workoutId: w1, date: '2026-11-01', timestamp: 9, unit: 'kg', sets: [{ weight: 30, reps: 12 }] });
    old.close();

    const up = new WorkoutDB(name);
    await up.open();
    const ex = await listExercises(up);
    expect(ex.find((e) => e.name === 'Bench Press')).toMatchObject({ id: 'default:bench-press', dirty: 0 });
    const mineRow = ex.find((e) => e.name === 'Cable Crunch')!;
    expect(mineRow.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(mineRow.dirty).toBe(1);
    expect(await up.workouts.count()).toBe(0);
    expect(await up.entries.count()).toBe(0);
    expect((await up.pendingDeletes.toArray()).map((d) => d.table).sort()).toEqual(['entries', 'workouts']);
    expect(up.tables.map((t) => t.name).sort()).toEqual(['entries_u', 'exercises_u', 'meta', 'pendingDeletes', 'workouts_u']);
    await up.delete();
  });
});

describe('upgrade from version 6', () => {
  it('adds the new built-in exercises, skipping ones already made under the same name', async () => {
    const name = `test-upgrade6-${n++}`;
    const old = await makeOld(name, 6, {
      exercises_u: 'id, name, dirty',
      workouts_u: 'id, date, dirty',
      entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
      pendingDeletes: 'key',
      meta: 'key',
    });
    const first30 = DEFAULT_EXERCISES.slice(0, 30);
    await old.table('exercises_u').bulkAdd(first30.map((x) => ({ id: defaultExerciseId(x)!, name: x, updatedAt: 0, dirty: 0 })));
    await old.table('exercises_u').add({ id: 'mine-1', name: 'push up', updatedAt: 5, dirty: 0 });
    old.close();

    const up = new WorkoutDB(name);
    await up.open();
    const ex = await listExercises(up);
    expect(ex).toHaveLength(DEFAULT_EXERCISES.length);
    expect(ex.filter((e) => e.name.toLowerCase().replace(/\W/g, '') === 'pushup').map((e) => e.id)).toEqual(['mine-1']);
    expect(ex.find((e) => e.name === 'Goblet Squat')).toMatchObject({ id: 'default:goblet-squat', updatedAt: 0, dirty: 0 });
    expect(ex.find((e) => e.name === 'T-Bar Row')?.id).toBe('default:t-bar-row');
    expect(await up.pendingDeletes.count()).toBe(0);
    await up.delete();
  });
});

describe('upgrade from version 7', () => {
  it('adds the kettlebell exercises but not a built-in deleted earlier', async () => {
    const name = `test-upgrade7-${n++}`;
    const old = await makeOld(name, 7, {
      exercises_u: 'id, name, dirty',
      workouts_u: 'id, date, dirty',
      entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
      pendingDeletes: 'key',
      meta: 'key',
    });
    const v7 = DEFAULT_EXERCISES.filter((x) => !x.startsWith('Kettlebell') && x !== 'Turkish Get-Up' && x !== 'Hack Squat');
    await old.table('exercises_u').bulkAdd(v7.map((x) => ({ id: defaultExerciseId(x)!, name: x, updatedAt: 0, dirty: 0 })));
    await old.table('exercises_u').add({ id: 'mine-kb', name: 'kettlebell swing', updatedAt: 5, dirty: 0 });
    old.close();

    const up = new WorkoutDB(name);
    await up.open();
    const ex = await listExercises(up);
    expect(ex).toHaveLength(DEFAULT_EXERCISES.length - 1);
    expect(ex.find((e) => e.name === 'Hack Squat')).toBeUndefined();
    expect(ex.filter((e) => e.name.toLowerCase() === 'kettlebell swing').map((e) => e.id)).toEqual(['mine-kb']);
    expect(ex.find((e) => e.name === 'Turkish Get-Up')).toMatchObject({ id: 'default:turkish-get-up', dirty: 0 });
    await up.delete();
  });
});

describe('upgrade from version 8', () => {
  it('marks every existing workout as saved, without flagging it for upload', async () => {
    const name = `test-upgrade8-${n++}`;
    const old = await makeOld(name, 8, {
      exercises_u: 'id, name, dirty',
      workouts_u: 'id, date, dirty',
      entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
      pendingDeletes: 'key',
      meta: 'key',
    });
    const bench = defaultExerciseId('Bench Press')!;
    await old.table('exercises_u').add({ id: bench, name: 'Bench Press', updatedAt: 0, dirty: 0 });
    await old.table('workouts_u').bulkAdd([
      { id: 'w1', date: '2026-11-20', exerciseIds: [bench], createdAt: 1, updatedAt: 1, dirty: 0 },
      { id: 'w2', date: '2026-11-21', exerciseIds: [bench], createdAt: 2, copiedFrom: 'w1', updatedAt: 2, dirty: 0 },
    ]);
    old.close();

    const up = new WorkoutDB(name);
    await up.open();
    const ws = await up.workouts.toArray();
    expect(ws.map((w) => [w.id, w.saved, w.dirty])).toEqual([
      ['w1', true, 0],
      ['w2', true, 0],
    ]);
    expect((await listSavedWorkouts(up)).map((w) => w.id)).toEqual(['w2', 'w1']);
    await up.delete();
  });
});

describe('upgrade from version 9', () => {
  it('adds the December exercises but not a built-in deleted earlier', async () => {
    const name = `test-upgrade9-${n++}`;
    const old = await makeOld(name, 9, {
      exercises_u: 'id, name, dirty',
      workouts_u: 'id, date, dirty',
      entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
      pendingDeletes: 'key',
      meta: 'key',
    });
    const v9 = DEFAULT_EXERCISES.slice(0, DEFAULT_EXERCISES.indexOf('Decline Bench Press')).filter((x) => x !== 'Hack Squat');
    await old.table('exercises_u').bulkAdd(v9.map((x) => ({ id: defaultExerciseId(x)!, name: x, updatedAt: 0, dirty: 0 })));
    await old.table('exercises_u').add({ id: 'mine-gm', name: 'good mornings', updatedAt: 5, dirty: 0 });
    await old.table('exercises_u').add({ id: 'mine-pd', name: 'Pec-Deck', updatedAt: 5, dirty: 0 });
    old.close();

    const up = new WorkoutDB(name);
    await up.open();
    const ex = await listExercises(up);
    expect(ex.find((e) => e.name === 'Hack Squat')).toBeUndefined();
    expect(ex.filter((e) => e.name.toLowerCase().includes('pec')).map((e) => e.id)).toEqual(['mine-pd']);
    expect(ex.find((e) => e.name === 'Decline Bench Press')).toMatchObject({ id: 'default:decline-bench-press', updatedAt: 0, dirty: 0 });
    expect(ex.find((e) => e.name === 'Kettlebell Squat')?.id).toBe('default:kettlebell-squat');
    // "good mornings" isn't the same name as "Good Morning", so the built-in is added too.
    expect(ex).toHaveLength(DEFAULT_EXERCISES.length - 1 - 1 + 2);
    await up.delete();
  });
});

describe('upgrade from version 10', () => {
  it('adds the bent barbell curl, skipping it if the person already made one', async () => {
    const stores = {
      exercises_u: 'id, name, dirty',
      workouts_u: 'id, date, dirty',
      entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
      pendingDeletes: 'key',
      meta: 'key',
    };
    const v10 = DEFAULT_EXERCISES.slice(0, DEFAULT_EXERCISES.indexOf('Bicep Bent Barbell Curl')).filter((x) => x !== 'Pec Deck');
    const seed = v10.map((x) => ({ id: defaultExerciseId(x)!, name: x, updatedAt: 0, dirty: 0 }));

    const name = `test-upgrade10-${n++}`;
    const old = await makeOld(name, 10, stores);
    await old.table('exercises_u').bulkAdd(seed);
    old.close();
    const up = new WorkoutDB(name);
    await up.open();
    const ex = await listExercises(up);
    expect(ex.find((e) => e.name === 'Pec Deck')).toBeUndefined();
    expect(ex.find((e) => e.name === 'Bicep Bent Barbell Curl')).toMatchObject({ id: 'default:bicep-bent-barbell-curl', updatedAt: 0, dirty: 0 });
    expect(ex).toHaveLength(DEFAULT_EXERCISES.length - 1);
    await up.delete();

    const name2 = `test-upgrade10-${n++}`;
    const old2 = await makeOld(name2, 10, stores);
    await old2.table('exercises_u').bulkAdd(seed);
    await old2.table('exercises_u').add({ id: 'mine-ez', name: 'bicep bent barbell curl', updatedAt: 5, dirty: 0 });
    old2.close();
    const up2 = new WorkoutDB(name2);
    await up2.open();
    const ex2 = await listExercises(up2);
    expect(ex2.filter((e) => exerciseNameKey(e.name) === 'bicepbentbarbellcurl').map((e) => e.id)).toEqual(['mine-ez']);
    await up2.delete();
  });
});

describe('upgrade from version 11', () => {
  it('adds the isometric holds but not a built-in deleted earlier, skipping one the person already made', async () => {
    const name = `test-upgrade11-${n++}`;
    const old = await makeOld(name, 11, {
      exercises_u: 'id, name, dirty',
      workouts_u: 'id, date, dirty',
      entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
      pendingDeletes: 'key',
      meta: 'key',
    });
    const v11 = DEFAULT_EXERCISES.slice(0, DEFAULT_EXERCISES.indexOf('Plank')).filter((x) => x !== 'Spider Curl');
    await old.table('exercises_u').bulkAdd(v11.map((x) => ({ id: defaultExerciseId(x)!, name: x, updatedAt: 0, dirty: 0 })));
    await old.table('exercises_u').add({ id: 'mine-plank', name: 'plank', updatedAt: 5, dirty: 0 });
    old.close();

    const up = new WorkoutDB(name);
    await up.open();
    const ex = await listExercises(up);
    expect(ex.find((e) => e.name === 'Spider Curl')).toBeUndefined();
    expect(ex.filter((e) => exerciseNameKey(e.name) === 'plank').map((e) => e.id)).toEqual(['mine-plank']);
    expect(ex.find((e) => e.name === 'Wall Sit')).toMatchObject({ id: 'default:wall-sit', updatedAt: 0, dirty: 0 });
    expect(ex.find((e) => e.name === 'Push-up Hold')?.id).toBe('default:push-up-hold');
    expect(ex).toHaveLength(DEFAULT_EXERCISES.length - 1);
    await up.delete();
  });
});

describe('upgrade from version 12', () => {
  it('adds the stretches, skipping one the person already made', async () => {
    const name = `test-upgrade12-${n++}`;
    const old = await makeOld(name, 12, {
      exercises_u: 'id, name, dirty',
      workouts_u: 'id, date, dirty',
      entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
      pendingDeletes: 'key',
      meta: 'key',
    });
    const v12 = DEFAULT_EXERCISES.slice(0, DEFAULT_EXERCISES.indexOf('Seated Hamstring Stretch')).filter((x) => x !== 'Plank');
    await old.table('exercises_u').bulkAdd(v12.map((x) => ({ id: defaultExerciseId(x)!, name: x, updatedAt: 0, dirty: 0 })));
    await old.table('exercises_u').add({ id: 'mine-childs-pose', name: "child's pose", updatedAt: 5, dirty: 0 });
    old.close();

    const up = new WorkoutDB(name);
    await up.open();
    const ex = await listExercises(up);
    // A built-in deleted earlier stays deleted.
    expect(ex.find((e) => e.name === 'Plank')).toBeUndefined();
    expect(ex.filter((e) => exerciseNameKey(e.name) === exerciseNameKey("Child's Pose")).map((e) => e.id)).toEqual(['mine-childs-pose']);
    expect(ex.find((e) => e.name === 'Wall Calf Stretch')).toMatchObject({ id: 'default:wall-calf-stretch', updatedAt: 0, dirty: 0 });
    expect(ex).toHaveLength(DEFAULT_EXERCISES.length - 1);
    await up.delete();
  });
});

describe('change tracking', () => {
  it('seeds built-in exercises with fixed ids and no pending changes', async () => {
    const ex = await listExercises(db);
    expect(ex.every((e) => e.id.startsWith('default:') && e.dirty === 0 && e.updatedAt === 0)).toBe(true);
  });

  it('flags adds and edits for upload and records deletes', async () => {
    const id = await addExercise('Cable Crunch', db);
    expect(await db.exercises.get(id)).toMatchObject({ dirty: 1 });
    const bench = await benchId();
    await renameExercise(bench, 'Flat Bench', db);
    expect(await db.exercises.get(bench)).toMatchObject({ dirty: 1, name: 'Flat Bench' });
    const e = await addEntry({ exerciseId: bench, unit: 'kg', ...ms(80, 5) }, db);
    await deleteExercise(bench, db);
    const keys = (await db.pendingDeletes.toArray()).map((d) => d.key).sort();
    expect(keys).toEqual([`entries:${e}`, `exercises:${bench}`]);
  });

  it('does not track changes made in an untracked transaction', async () => {
    const bench = await benchId();
    await db.transaction('rw', db.all, async (tx) => {
      untracked(tx);
      await db.exercises.update(bench, { name: 'Remote name' });
      await db.exercises.delete(defaultExerciseId('Squat')!);
    });
    expect(await db.exercises.get(bench)).toMatchObject({ dirty: 0, name: 'Remote name' });
    expect(await db.pendingDeletes.count()).toBe(0);
  });
});

describe('workouts', () => {
  async function ids(...names: string[]) {
    return Promise.all(names.map(async (n) => (await db.exercises.where('name').equals(n).first())!.id));
  }

  it("creates today's workout, one per day", async () => {
    const [bench, squat] = await ids('Bench Press', 'Squat');
    const id = await createWorkout({ exerciseIds: [bench, squat, bench], name: ' Push ' }, db);
    const w = (await getWorkoutByDate(localDate(), db))!;
    expect(w).toMatchObject({ id, exerciseIds: [bench, squat], name: 'Push' });
    await expect(createWorkout({ exerciseIds: [bench] }, db)).rejects.toThrow(/already a workout/);
    await expect(createWorkout({ exerciseIds: [], date: '2026-01-01' }, db)).rejects.toThrow(/at least one/);
  });

  it('saves one entry per exercise and replaces it on re-save', async () => {
    const [bench, squat] = await ids('Bench Press', 'Squat');
    const w = await createWorkout({ exerciseIds: [bench] }, db);
    const e1 = await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(80, 8) }, db);
    const e2 = await saveWorkoutEntry(w, bench, { unit: 'kg', weight: 85, reps: 5 }, db);
    expect(e2).toBe(e1);
    const entries = await listWorkoutEntries(w, db);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ workoutId: w, date: localDate(), weight: 85, reps: 5 });
    await expect(saveWorkoutEntry(w, squat, { unit: 'kg', ...ms(100, 5) }, db)).rejects.toThrow(/not in this workout/);
  });

  it('removing an exercise from the workout deletes its entry there', async () => {
    const [bench, squat, row] = await ids('Bench Press', 'Squat', 'Barbell Row');
    const w = await createWorkout({ exerciseIds: [bench, squat] }, db);
    await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(80, 8) }, db);
    await saveWorkoutEntry(w, squat, { unit: 'kg', ...ms(100, 5) }, db);
    await updateWorkout(w, { exerciseIds: [squat, row] }, db);
    expect((await db.workouts.get(w))!.exerciseIds).toEqual([squat, row]);
    expect((await listWorkoutEntries(w, db)).map((e) => e.exerciseId)).toEqual([squat]);
    await expect(updateWorkout(w, { exerciseIds: [] }, db)).rejects.toThrow(/at least one/);
  });

  it('finds the last entry from before this workout', async () => {
    const [bench] = await ids('Bench Press');
    await addEntry({ exerciseId: bench, unit: 'kg', ...ms(75, 8), timestamp: 1000 }, db);
    const w = await createWorkout({ exerciseIds: [bench] }, db);
    await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(80, 8) }, db);
    expect((await getLastEntryOutside(bench, w, db))!.weight).toBe(75);
  });

  it('finds the last note from before this workout, skipping entries without one', async () => {
    const [bench] = await ids('Bench Press');
    expect(await getLastNote(bench, 'none', db)).toBeUndefined();
    await addEntry({ exerciseId: bench, unit: 'kg', ...ms(70, 8), notes: 'Seat on 4', timestamp: 1000 }, db);
    await addEntry({ exerciseId: bench, unit: 'kg', ...ms(72, 8), timestamp: 2000 }, db);
    const w = await createWorkout({ exerciseIds: [bench] }, db);
    await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(80, 8), notes: 'This time' }, db);
    expect((await getLastNote(bench, w, db))!.notes).toBe('Seat on 4');
    await addEntry({ exerciseId: bench, unit: 'kg', ...ms(75, 8), notes: '  ', timestamp: 3000 }, db);
    expect((await getLastNote(bench, w, db))!.notes).toBe('Seat on 4');
  });

  it('lists newest first, and deleting removes its entries', async () => {
    const [bench] = await ids('Bench Press');
    const older = await createWorkout({ exerciseIds: [bench], date: '2026-11-01' }, db);
    const newer = await createWorkout({ exerciseIds: [bench], date: '2026-11-10' }, db);
    expect((await listWorkouts(db)).map((w) => w.id)).toEqual([newer, older]);
    await saveWorkoutEntry(older, bench, { unit: 'kg', ...ms(80, 8) }, db);
    await deleteWorkout(older, db);
    expect(await db.workouts.count()).toBe(1);
    expect(await db.entries.count()).toBe(0);
  });

  it('repeats a workout with the same name, exercises and order, starting from its sets', async () => {
    const [bench, squat, row] = await ids('Bench Press', 'Squat', 'Barbell Row');
    const src = await createWorkout({ exerciseIds: [squat, bench, row], name: 'Full body', date: '2026-11-20' }, db);
    await saveWorkoutEntry(src, squat, { unit: 'kg', weight: 110, reps: 3 }, db);
    await saveWorkoutEntry(src, bench, { unit: 'kg', ...ms(80, 8) }, db);
    // A newer one-off squat entry must not override the repeated workout's sets.
    await addEntry({ exerciseId: squat, unit: 'kg', ...ms(60, 10), timestamp: Date.now() - 1000 }, db);

    const id = await repeatWorkout(src, undefined, db);
    const w = (await db.workouts.get(id))!;
    expect(w).toMatchObject({ date: localDate(), name: 'Full body', exerciseIds: [squat, bench, row], copiedFrom: src });
    expect(await getStartingEntry(w, squat, db)).toMatchObject({ weight: 110, reps: 3 });
    expect((await getStartingEntry(w, bench, db))!).toMatchObject(ms(80, 8));
    // Not logged in the source: falls back to the last entry, or nothing.
    expect(await getStartingEntry(w, row, db)).toBeUndefined();
    await expect(repeatWorkout(src, undefined, db)).rejects.toThrow(/already a workout/);
  });

  it("can replace today's workout with a repeat", async () => {
    const [bench, squat] = await ids('Bench Press', 'Squat');
    const src = await createWorkout({ exerciseIds: [squat], name: 'Legs', date: '2026-11-20' }, db);
    await saveWorkoutEntry(src, squat, { unit: 'kg', ...ms(100, 5) }, db);
    const todayId = await createWorkout({ exerciseIds: [bench] }, db);
    await saveWorkoutEntry(todayId, bench, { unit: 'kg', ...ms(80, 8) }, db);

    await expect(repeatWorkout(src, undefined, db)).rejects.toThrow(/already a workout/);
    const id = await repeatWorkout(src, undefined, db, true);
    const w = (await getWorkoutByDate(localDate(), db))!;
    expect(w).toMatchObject({ id, name: 'Legs', exerciseIds: [squat], copiedFrom: src });
    expect(await db.workouts.get(todayId)).toBeUndefined();
    expect(await listWorkoutEntries(todayId, db)).toHaveLength(0);
    // Source untouched; repeating today's own workout onto itself is refused.
    expect(await listWorkoutEntries(src, db)).toHaveLength(1);
    await expect(repeatWorkout(id, undefined, db, true)).rejects.toThrow(/already on that day/);
  });

  it('falls back to the last entry if the source workout was deleted', async () => {
    const [bench] = await ids('Bench Press');
    const src = await createWorkout({ exerciseIds: [bench], date: '2026-11-20' }, db);
    await saveWorkoutEntry(src, bench, { unit: 'kg', ...ms(80, 8) }, db);
    await addEntry({ exerciseId: bench, unit: 'kg', ...ms(70, 10), timestamp: 5 }, db);
    const id = await repeatWorkout(src, undefined, db);
    await deleteWorkout(src, db);
    const w = (await db.workouts.get(id))!;
    expect((await getStartingEntry(w, bench, db))!).toMatchObject(ms(70, 10));
  });

  it('deleting an exercise removes it from workouts', async () => {
    const [bench, squat] = await ids('Bench Press', 'Squat');
    const w = await createWorkout({ exerciseIds: [bench, squat] }, db);
    await deleteExercise(bench, db);
    expect((await db.workouts.get(w))!.exerciseIds).toEqual([squat]);
  });

  it('round-trips workouts through a backup', async () => {
    const [bench] = await ids('Bench Press');
    const w = await createWorkout({ exerciseIds: [bench] }, db);
    await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(80, 8) }, db);
    const backup = JSON.parse(JSON.stringify(await exportData(db)));
    const other = new WorkoutDB(`test-${n++}`);
    await other.open();
    expect(await importData(backup, other)).toMatchObject({ workouts: 1, entries: 1 });
    expect((await listWorkoutEntries(w, other))[0].workoutId).toBe(w);
    await other.delete();
  });
});

describe('saved workouts', () => {
  it('saves new workouts unless told not to, and repeats start unsaved', async () => {
    const bench = await benchId();
    const a = await createWorkout({ exerciseIds: [bench], date: '2026-11-01' }, db);
    const b = await createWorkout({ exerciseIds: [bench], date: '2026-11-02', saved: false }, db);
    const c = await repeatWorkout(a, '2026-11-03', db);
    expect((await db.workouts.get(a))!.saved).toBe(true);
    expect((await db.workouts.get(b))!.saved).toBe(false);
    expect((await db.workouts.get(c))!.saved).toBe(false);
    expect((await listSavedWorkouts(db)).map((w) => w.id)).toEqual([a]);

    await updateWorkout(b, { saved: true }, db);
    await updateWorkout(a, { saved: false }, db);
    expect((await listSavedWorkouts(db)).map((w) => w.id)).toEqual([b]);
  });

  it('counts a workout without the flag as saved', () => {
    expect(isSaved({})).toBe(true);
    expect(isSaved({ saved: true })).toBe(true);
    expect(isSaved({ saved: false })).toBe(false);
  });
});

describe('past days', () => {
  const yesterday = () => localDate(Date.now() - 86400000);
  const tomorrow = () => localDate(Date.now() + 86400000);

  it('stamps a past day at midday and today at the current time', () => {
    const now = new Date(2026, 10, 25, 9, 30).getTime();
    expect(timestampForDay('2026-11-25', now)).toBe(now);
    const t = timestampForDay('2026-11-20', now);
    expect(localDate(t)).toBe('2026-11-20');
    expect(new Date(t).getHours()).toBe(12);
  });

  it('adds a past workout, fills it in, and pre-fills from before that day only', async () => {
    const bench = await benchId();
    await addEntry({ exerciseId: bench, unit: 'kg', ...ms(70, 8), timestamp: timestampForDay('2026-11-01') }, db);
    await addEntry({ exerciseId: bench, unit: 'kg', ...ms(90, 3) }, db); // today, after the past day
    const w = await createWorkout({ exerciseIds: [bench], date: '2026-11-10' }, db);
    const workout = (await db.workouts.get(w))!;
    expect((await getStartingEntry(workout, bench, db))!.weight).toBe(70);
    const e = await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(75, 6) }, db);
    expect(await db.entries.get(e)).toMatchObject({ date: '2026-11-10' });
    // Today's entry is still the most recent.
    expect((await getLastEntry(bench, db))!.weight).toBe(90);
  });

  it('refuses entries on future days', async () => {
    const bench = await benchId();
    await expect(addEntry({ exerciseId: bench, unit: 'kg', ...ms(1, 1), timestamp: Date.now() + 2 * 86400000 }, db)).rejects.toThrow(/future/);
  });

  it('plans a workout on a future day but does not log it until then', async () => {
    const bench = await benchId();
    const planned = await createWorkout({ exerciseIds: [bench], date: tomorrow() }, db);
    expect(isPlanned((await getWorkout(planned, db))!)).toBe(true);
    await expect(saveWorkoutEntry(planned, bench, { unit: 'kg', ...ms(80, 5) }, db)).rejects.toThrow(/planned for a future day/);
    // A repeat can go on a future day too, and an empty workout can move forward or back.
    const today = await createWorkout({ exerciseIds: [bench] }, db);
    await expect(repeatWorkout(today, tomorrow(), db)).rejects.toThrow(/already a workout/);
    const later = new Date();
    later.setDate(later.getDate() + 3);
    const inThree = localDate(later.getTime());
    const copy = await repeatWorkout(today, inThree, db);
    expect((await getWorkout(copy, db))!.date).toBe(inThree);
    await updateWorkout(planned, { date: yesterday() }, db);
    await updateWorkout(planned, { date: tomorrow() }, db);
    // Once something is logged, the workout can't move into the future.
    await saveWorkoutEntry(today, bench, { unit: 'kg', ...ms(80, 5) }, db);
    await deleteWorkout(planned, db);
    await expect(updateWorkout(today, { date: tomorrow() }, db)).rejects.toThrow(/future/);
  });

  it('moves a quick-log entry to another day, but not one logged in a workout', async () => {
    const bench = await benchId();
    const q = await addEntry({ exerciseId: bench, unit: 'kg', ...ms(80, 5) }, db);
    await updateEntry(q, { ...ms(80, 5), date: yesterday() }, db);
    expect((await db.entries.get(q))!.date).toBe(yesterday());
    await expect(updateEntry(q, { ...ms(80, 5), date: tomorrow() }, db)).rejects.toThrow(/future/);
    const w = await createWorkout({ exerciseIds: [bench] }, db);
    const we = await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(80, 5) }, db);
    await expect(updateEntry(we, { ...ms(80, 5), date: yesterday() }, db)).rejects.toThrow(/part of a workout/);
  });

  it("moves a workout and its entries to another day, unless that day has one", async () => {
    const bench = await benchId();
    const w = await createWorkout({ exerciseIds: [bench] }, db);
    const e = await saveWorkoutEntry(w, bench, { unit: 'kg', ...ms(80, 5) }, db);
    await updateWorkout(w, { date: '2026-11-03' }, db);
    expect((await db.workouts.get(w))!.date).toBe('2026-11-03');
    expect(localDate((await db.entries.get(e))!.timestamp)).toBe('2026-11-03');
    expect((await db.entries.get(e))!.date).toBe('2026-11-03');
    await createWorkout({ exerciseIds: [bench], date: '2026-11-04' }, db);
    await expect(updateWorkout(w, { date: '2026-11-04' }, db)).rejects.toThrow(/already a workout/);
  });
});

