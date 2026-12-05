import Dexie, { type EntityTable, type Transaction } from 'dexie';
import { recentWorkoutExercises } from './frequency';

export type Unit = 'lb' | 'kg';

/**
 * Every synced row carries these. Ids are strings that are unique across devices
 * (random UUIDs, or "default:<slug>" for the built-in exercises).
 */
export interface Tracked {
  /** When this row last changed on this device (or the remote change it took), ms since epoch. */
  updatedAt?: number;
  /** 1 while the row has a local change that has not been uploaded yet. */
  dirty?: 0 | 1;
}

export interface Exercise extends Tracked {
  id: string;
  name: string;
  /** A how-to video link the person pasted in (overrides the built-in one). Synced. */
  videoUrl?: string;
}

/** Shape of one set in older versions (entries held a list of them). */
interface SetEntry {
  weight: number;
  reps: number;
}

export interface Entry extends Tracked {
  id: string;
  exerciseId: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  /** Exact save time, ms since epoch. Used to find the most recent entry. */
  timestamp: number;
  unit: Unit;
  /** The max set: the heaviest weight lifted, and for how many reps. */
  weight: number;
  reps: number;
  notes?: string;
  /** Set when the entry was logged as part of a workout. */
  workoutId?: string;
}

/** A day's workout: the exercises picked for that day, in order. Entries link back via workoutId. */
export interface Workout extends Tracked {
  id: string;
  /** Local calendar day, YYYY-MM-DD. One workout per day. */
  date: string;
  name?: string;
  exerciseIds: string[];
  createdAt: number;
  /** The workout this one was repeated from; its sets are the starting point for each exercise. */
  copiedFrom?: string;
  /**
   * Listed under Saved workouts, to repeat later. Chosen when building a workout; repeats
   * start unsaved. Missing (rows from before v9, or from an older app) counts as saved.
   */
  saved?: boolean;
}

/** Whether a workout is listed under Saved workouts (missing counts as saved). */
export function isSaved(w: Pick<Workout, 'saved'>): boolean {
  return w.saved !== false;
}

export type SyncedTable = 'exercises' | 'workouts' | 'entries';

/** A row deleted on this device that the server has not been told about yet. */
export interface PendingDelete {
  /** "<table>:<id>" */
  key: string;
  table: SyncedTable;
  id: string;
  at: number;
}

export interface Meta {
  key: string;
  value: unknown;
}

/** Entry shape from version 1: one weight and rep count repeated for N sets. */
type EntryV1<T> = Omit<T, 'sets'> & { weight: number; reps: number; sets: number };

function upgradeEntry<T>(e: EntryV1<T>): Omit<T, 'sets'> & { sets: SetEntry[] } {
  const { weight, reps, sets, ...rest } = e;
  return { ...rest, sets: Array.from({ length: Math.max(1, sets) }, () => ({ weight, reps })) } as Omit<T, 'sets'> & {
    sets: SetEntry[];
  };
}

export type NewEntry = Omit<Entry, 'id' | 'date' | 'timestamp' | keyof Tracked> & { timestamp?: number };

/** Added in Dexie v8 (seeded into existing databases by that upgrade). */
const KETTLEBELL_EXERCISES = [
  'Kettlebell Swing',
  'Kettlebell Clean',
  'Kettlebell Press',
  'Kettlebell Row',
  'Kettlebell Floor Press',
  'Turkish Get-Up',
  'Kettlebell Front Squat',
  'Kettlebell Thruster',
  'Kettlebell Sumo High Pull',
  'Kettlebell Windmill',
];

/** Added in Dexie v10 (seeded into existing databases by that upgrade): two per focus area plus two asked for by name. */
const DECEMBER_EXERCISES = [
  'Decline Bench Press',
  'Machine Chest Press',
  'Pec Deck',
  'Kettlebell Squat',
  'Good Morning',
  'Seated Calf Raise',
  'Push Press',
  'Machine Shoulder Press',
  'Cable Curl',
  'Spider Curl',
  'Bench Dip',
  'Diamond Push-up',
  'Rack Pull',
  'Chest-Supported Row',
];

/** Added in Dexie v11 (seeded into existing databases by that upgrade): asked for by name. */
const BENT_BAR_EXERCISES = ['Bicep Bent Barbell Curl'];

/** Added in Dexie v12 (seeded into existing databases by that upgrade): static holds, tagged Isometric by their guides. */
const ISOMETRIC_EXERCISES = [
  'Plank',
  'Side Plank',
  'Wall Sit',
  'Glute Bridge Hold',
  'Split Squat Hold',
  'Dead Hang',
  'Superman Hold',
  'Bicep Curl Hold',
  'Lateral Raise Hold',
  'Push-up Hold',
];

/** Added in Dexie v13 (seeded into existing databases by that upgrade): stretches, tagged Stretch by their guides. */
const STRETCH_EXERCISES = [
  'Seated Hamstring Stretch',
  'Side-Lying Quad Stretch',
  'Kneeling Hip Flexor Stretch',
  'Wall Calf Stretch',
  'Figure-Four Glute Stretch',
  'Elbows-Back Chest Stretch',
  'Ball Chest Stretch',
  'Cross-Body Shoulder Stretch',
  'Behind-Back Shoulder Stretch',
  'Overhead Reach Stretch',
  'Standing Biceps Stretch',
  'Kneeling Biceps and Wrist Stretch',
  'Overhead Triceps Stretch',
  'Triceps Side Stretch',
  "Child's Pose",
  'Cat-Cow Stretch',
  'Wall Lat Stretch',
  'Upper Back Stretch',
  'Lying Spinal Twist',
  'Knees-to-Chest Stretch',
];

export const DEFAULT_EXERCISES = [
  'Bench Press',
  'Squat',
  'Deadlift',
  'Overhead Press',
  'Barbell Row',
  'Pull-up',
  'Lat Pulldown',
  'Bicep Curl',
  'Tricep Pushdown',
  'Leg Press',
  'Incline Bench Press',
  'Dumbbell Bench Press',
  'Chest Fly',
  'Dips',
  'Dumbbell Shoulder Press',
  'Lateral Raise',
  'Face Pull',
  'Shrugs',
  'Front Squat',
  'Romanian Deadlift',
  'Lunges',
  'Hip Thrust',
  'Leg Extension',
  'Leg Curl',
  'Calf Raise',
  'Seated Cable Row',
  'Dumbbell Row',
  'Chin-up',
  'Hammer Curl',
  'Skull Crusher',
  // Added in Dexie v7 (seeded into existing databases by that upgrade).
  'Goblet Squat',
  'Hack Squat',
  'Step-up',
  'Sumo Deadlift',
  'Push-up',
  'Incline Dumbbell Press',
  'Cable Crossover',
  'Arnold Press',
  'Upright Row',
  'Reverse Fly',
  'Preacher Curl',
  'Concentration Curl',
  'Incline Dumbbell Curl',
  'Close-Grip Bench Press',
  'Overhead Tricep Extension',
  'Tricep Kickback',
  'T-Bar Row',
  'Straight-Arm Pulldown',
  'Back Extension',
  'Inverted Row',
  ...KETTLEBELL_EXERCISES,
  ...DECEMBER_EXERCISES,
  ...BENT_BAR_EXERCISES,
  ...ISOMETRIC_EXERCISES,
  ...STRETCH_EXERCISES,
];


/** A new id that will not clash with one made on another device. */
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  // randomUUID needs a secure context (https or localhost); fall back for plain-http testing.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** The fixed id of a built-in exercise, so every device (and every fresh install) agrees on it. */
export function defaultExerciseId(name: string): string | undefined {
  const match = DEFAULT_EXERCISES.find((d) => d.toLowerCase() === name.trim().toLowerCase());
  return match ? 'default:' + match.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined;
}

/** An exercise name for matching: lower case, letters and digits only ("Push-up" and "push up" match). */
export function exerciseNameKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/** Built-in exercises as seeded rows. They count as unchanged (not dirty, time 0), so any edit made elsewhere wins. */
function seedExercises(names: string[] = DEFAULT_EXERCISES): Exercise[] {
  return names.map((name) => ({ id: defaultExerciseId(name)!, name, updatedAt: 0, dirty: 0 }));
}

/**
 * Upgrade step that adds the given built-in exercises the database doesn't have yet, skipping any the
 * person already made themselves under the same name (ignoring case, spaces and punctuation).
 */
async function addMissingDefaults(tx: Transaction, names: string[]) {
  untracked(tx);
  const have = new Set(((await tx.table('exercises_u').toArray()) as Exercise[]).map((e) => exerciseNameKey(e.name)));
  const missing = names.filter((n) => !have.has(exerciseNameKey(n)));
  await tx.table('exercises_u').bulkPut(seedExercises(missing));
}

/**
 * Marks a transaction as "don't track": writes in it are not flagged for upload and
 * deletes are not recorded. Used for changes that came from the server, and for seeding.
 */
export function untracked(tx: Transaction | null | undefined) {
  if (tx) (tx as unknown as { __untracked?: boolean }).__untracked = true;
}

function isUntracked(tx: Transaction | null | undefined) {
  return !!(tx as unknown as { __untracked?: boolean } | undefined)?.__untracked;
}

type Listener = () => void;
const changeListeners = new Set<Listener>();

/** Called after any local change that will need uploading. Returns an unsubscribe function. */
export function onLocalChange(fn: Listener) {
  changeListeners.add(fn);
  return () => changeListeners.delete(fn);
}

export class WorkoutDB extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>;
  entries!: EntityTable<Entry, 'id'>;
  workouts!: EntityTable<Workout, 'id'>;
  pendingDeletes!: EntityTable<PendingDelete, 'key'>;
  meta!: EntityTable<Meta, 'key'>;

  constructor(name = 'workout-tracker') {
    super(name);
    this.version(1).stores({
      exercises: '++id, &name',
      entries: '++id, exerciseId, date, [exerciseId+timestamp]',
    });
    // v2: each set has its own weight and reps; adds the larger default exercise list.
    this.version(2)
      .stores({})
      .upgrade(async (tx) => {
        await tx
          .table('entries')
          .toCollection()
          .modify((e: { sets: unknown }, ref: { value: unknown }) => {
            if (!Array.isArray(e.sets)) ref.value = upgradeEntry(e as unknown as EntryV1<{ sets: SetEntry[] }>);
          });
        const have = new Set(
          ((await tx.table('exercises').toArray()) as { name: string }[]).map((x) => x.name.toLowerCase()),
        );
        const missing = DEFAULT_EXERCISES.filter((n) => !have.has(n.toLowerCase()));
        await tx.table('exercises').bulkAdd(missing.map((name) => ({ name })));
      });
    // v3: workouts, and entries can belong to one.
    this.version(3).stores({
      entries: '++id, exerciseId, date, workoutId, [exerciseId+timestamp]',
      workouts: '++id, &date',
    });
    // v4: ids that are unique across devices, plus change tracking, for sync.
    // IndexedDB can't change a table's key type in place, so rows are copied to new tables.
    // Names and dates are no longer unique indexes: two devices can briefly hold a
    // duplicate until sync merges them.
    this.version(4)
      .stores({
        exercises_u: 'id, name, dirty',
        workouts_u: 'id, date, dirty',
        entries_u: 'id, exerciseId, date, workoutId, [exerciseId+timestamp], dirty',
        pendingDeletes: 'key',
        meta: 'key',
      })
      .upgrade(async (tx) => {
        untracked(tx);
        const now = Date.now();
        const exMap = new Map<number, string>();
        const woMap = new Map<number, string>();
        const oldEx = (await tx.table('exercises').toArray()) as { id: number; name: string }[];
        const exercises: Exercise[] = oldEx.map((e) => {
          const fixed = defaultExerciseId(e.name);
          const unchangedDefault = fixed && DEFAULT_EXERCISES.includes(e.name);
          const id = fixed ?? newId();
          exMap.set(e.id, id);
          return unchangedDefault
            ? { id, name: e.name, updatedAt: 0, dirty: 0 }
            : { id, name: e.name, updatedAt: now, dirty: 1 };
        });
        const oldWo = (await tx.table('workouts').toArray()) as (Omit<Workout, 'id' | 'exerciseIds' | 'copiedFrom'> & {
          id: number;
          exerciseIds: number[];
          copiedFrom?: number;
        })[];
        for (const w of oldWo) woMap.set(w.id, newId());
        const workouts: Workout[] = oldWo.map((w) => {
          const { copiedFrom, ...rest } = w;
          const from = copiedFrom != null ? woMap.get(copiedFrom) : undefined;
          return {
            ...rest,
            id: woMap.get(w.id)!,
            exerciseIds: w.exerciseIds.map((x) => exMap.get(x)).filter((x): x is string => !!x),
            ...(from ? { copiedFrom: from } : {}),
            updatedAt: now,
            dirty: 1,
          };
        });
        const oldEn = (await tx.table('entries').toArray()) as (Omit<Entry, 'id' | 'exerciseId' | 'workoutId'> & {
          id: number;
          exerciseId: number;
          workoutId?: number;
        })[];
        const entries: Entry[] = oldEn
          .filter((e) => exMap.has(e.exerciseId))
          .map((e) => {
            const { workoutId, ...rest } = e;
            const wid = workoutId != null ? woMap.get(workoutId) : undefined;
            return {
              ...rest,
              id: newId(),
              exerciseId: exMap.get(e.exerciseId)!,
              ...(wid ? { workoutId: wid } : {}),
              updatedAt: now,
              dirty: 1,
            };
          });
        await tx.table('exercises_u').bulkAdd(exercises);
        await tx.table('workouts_u').bulkAdd(workouts);
        await tx.table('entries_u').bulkAdd(entries);
      });
    // v5: drop the old number-id tables.
    this.version(5).stores({ exercises: null, entries: null, workouts: null });
    // v6: an entry is one "max set" (weight and reps) instead of a list of sets. Logged
    // history in the old shape is cleared (entries and workouts; exercises are kept), and
    // each delete is recorded so sync clears it from the account too.
    this.version(6)
      .stores({})
      .upgrade(async (tx) => {
        untracked(tx);
        const at = Date.now();
        const gone: PendingDelete[] = [];
        for (const [name, store] of [['entries', 'entries_u'], ['workouts', 'workouts_u']] as const) {
          const keys = (await tx.table(store).toCollection().primaryKeys()) as string[];
          for (const id of keys) gone.push({ key: `${name}:${id}`, table: name, id, at });
          await tx.table(store).clear();
        }
        await tx.table('pendingDeletes').bulkPut(gone);
      });
    // v7: more built-in exercises. Adds each one that is missing, skipping any the person
    // already made themselves under the same name (ignoring case, spaces and punctuation).
    this.version(7)
      .stores({})
      .upgrade((tx) =>
        addMissingDefaults(
          tx,
          DEFAULT_EXERCISES.filter((n) => !KETTLEBELL_EXERCISES.includes(n) && !DECEMBER_EXERCISES.includes(n) && !BENT_BAR_EXERCISES.includes(n) && !ISOMETRIC_EXERCISES.includes(n) && !STRETCH_EXERCISES.includes(n)),
        ),
      );
    // v8: kettlebell exercises, added the same way (only these, so a built-in deleted since v7 stays deleted).
    this.version(8).stores({}).upgrade((tx) => addMissingDefaults(tx, KETTLEBELL_EXERCISES));
    // v9: workouts can be saved to repeat later. Every existing workout counts as saved.
    this.version(9)
      .stores({})
      .upgrade(async (tx) => {
        untracked(tx);
        await tx
          .table('workouts_u')
          .filter((w: Workout) => w.saved === undefined)
          .modify({ saved: true });
      });
    // v10: 14 more built-in exercises, added the same way as v8 (only these).
    this.version(10).stores({}).upgrade((tx) => addMissingDefaults(tx, DECEMBER_EXERCISES));
    // v11: the bent (EZ) barbell curl, added the same way (only this one).
    this.version(11).stores({}).upgrade((tx) => addMissingDefaults(tx, BENT_BAR_EXERCISES));
    // v12: 10 isometric holds, added the same way (only these).
    this.version(12).stores({}).upgrade((tx) => addMissingDefaults(tx, ISOMETRIC_EXERCISES));
    // v13: 20 stretches, added the same way (only these).
    this.version(13).stores({}).upgrade((tx) => addMissingDefaults(tx, STRETCH_EXERCISES));

    // The app uses the new tables under their usual names.
    this.exercises = this.table('exercises_u');
    this.workouts = this.table('workouts_u');
    this.entries = this.table('entries_u');

    this.on('populate', (tx) => {
      untracked(tx);
      tx.table('exercises_u').bulkAdd(seedExercises());
    });

    const track = (table: SyncedTable) => {
      const t = this[table] as unknown as Dexie.Table<Tracked & { id: string }, string>;
      const notify = (tx: Transaction) => tx.on('complete', () => changeListeners.forEach((fn) => fn()));
      t.hook('creating', function (_key, obj, tx) {
        if (isUntracked(tx)) return;
        obj.updatedAt = Date.now();
        obj.dirty = 1;
        notify(tx);
      });
      t.hook('updating', function (_mods, _key, _obj, tx) {
        if (isUntracked(tx)) return;
        notify(tx);
        return { updatedAt: Date.now(), dirty: 1 };
      });
      t.hook('deleting', (key, _obj, tx) => {
        if (isUntracked(tx)) return;
        const row: PendingDelete = { key: `${table}:${key}`, table, id: String(key), at: Date.now() };
        // Recorded in the same transaction when it includes pendingDeletes (all helpers here do);
        // otherwise straight after it.
        if (tx.storeNames.includes('pendingDeletes')) tx.table('pendingDeletes').put(row);
        else tx.on('complete', () => void this.pendingDeletes.put(row));
        notify(tx);
      });
    };
    track('exercises');
    track('workouts');
    track('entries');
  }

  /** Every table, for read-write transactions that may delete. */
  get all() {
    return [this.exercises, this.workouts, this.entries, this.pendingDeletes, this.meta];
  }
}

export const db = new WorkoutDB();

/** Today's date in the phone's local time zone, as YYYY-MM-DD. */
export function localDate(ms: number = Date.now()): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * A save time on the given local day: now, if it is today; otherwise midday that day,
 * so entries logged later for a past day still sort by the day they belong to.
 */
export function timestampForDay(date: string, now: number = Date.now()): number {
  if (localDate(now) === date) return now;
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0).getTime();
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Entries can only be logged for today or earlier; a workout can be planned for a future day. */
function checkDay(date: string, allowFuture = false) {
  if (!DATE_RE.test(date)) throw new Error('Pick a valid date.');
  if (!allowFuture && date > localDate()) throw new Error("You can't log a day in the future.");
}

/** A workout planned for a day after today: it can be built and edited, but not logged until its day. */
export function isPlanned(workout: Pick<Workout, 'date'>, today: string = localDate()) {
  return workout.date > today;
}

export function listExercises(database: WorkoutDB = db) {
  return database.exercises.orderBy('name').toArray();
}

async function findExerciseByName(name: string, database: WorkoutDB) {
  const lower = name.toLowerCase();
  return (await database.exercises.toArray()).find((e) => e.name.toLowerCase() === lower);
}

export async function addExercise(name: string, database: WorkoutDB = db): Promise<string> {
  const clean = name.trim();
  if (!clean) throw new Error('Exercise name is required.');
  const existing = await findExerciseByName(clean, database);
  if (existing) throw new Error(`"${existing.name}" already exists.`);
  return database.exercises.add({ id: newId(), name: clean });
}

export async function renameExercise(id: string, name: string, database: WorkoutDB = db) {
  const clean = name.trim();
  if (!clean) throw new Error('Exercise name is required.');
  const existing = await findExerciseByName(clean, database);
  if (existing && existing.id !== id) throw new Error(`"${existing.name}" already exists.`);
  await database.exercises.update(id, { name: clean });
}

/**
 * Sets (or with an empty string clears) an exercise's own how-to video link. Only http(s) links
 * are accepted; a bare "youtube.com/..." gets https:// added.
 */
export async function setExerciseVideo(id: string, url: string, database: WorkoutDB = db) {
  const clean = cleanVideoUrl(url);
  await database.exercises.update(id, { videoUrl: clean });
}

/** The link to store for what was typed: undefined for blank, throws for something that isn't a web link. */
export function cleanVideoUrl(url: string): string | undefined {
  const raw = url.trim();
  if (!raw) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new Error("That doesn't look like a link.");
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('Paste a web link (https://…).');
  if (!parsed.hostname.includes('.')) throw new Error("That doesn't look like a link.");
  return parsed.href;
}

/** Deletes an exercise, all of its entries, and removes it from any workouts. */
export function deleteExercise(id: string, database: WorkoutDB = db) {
  return database.transaction('rw', database.all, async () => {
    await database.entries.where('exerciseId').equals(id).delete();
    await database.workouts
      .filter((w) => w.exerciseIds.includes(id))
      .modify((w) => {
        w.exerciseIds = w.exerciseIds.filter((x) => x !== id);
      });
    await database.exercises.delete(id);
  });
}

export function countEntries(exerciseId: string, database: WorkoutDB = db) {
  return database.entries.where('exerciseId').equals(exerciseId).count();
}

/** The newest entry for an exercise, or undefined if none yet. */
export function getLastEntry(exerciseId: string, database: WorkoutDB = db) {
  return database.entries
    .where('[exerciseId+timestamp]')
    .between([exerciseId, Dexie.minKey], [exerciseId, Dexie.maxKey])
    .last();
}

/** Entries for an exercise, newest first. */
export function listEntries(exerciseId: string, database: WorkoutDB = db) {
  return database.entries
    .where('[exerciseId+timestamp]')
    .between([exerciseId, Dexie.minKey], [exerciseId, Dexie.maxKey])
    .reverse()
    .toArray();
}

/** Every entry, in no particular order (for the Home screen's insights). */
export function listAllEntries(database: WorkoutDB = db) {
  return database.entries.toArray();
}

/** Checks a max set. Returns an error message, or null when it's valid. */
export function validateMaxSet(set: { weight: number; reps: number }): string | null {
  if (!Number.isFinite(set.weight) || set.weight < 0) return 'Weight must be 0 or more.';
  if (!Number.isInteger(set.reps) || set.reps < 1) return 'Reps must be a whole number of 1 or more.';
  return null;
}

/** Records an entry stamped with the current day (or the given timestamp). */
export async function addEntry(input: NewEntry, database: WorkoutDB = db): Promise<string> {
  const error = validateMaxSet(input);
  if (error) throw new Error(error);
  const timestamp = input.timestamp ?? Date.now();
  checkDay(localDate(timestamp));
  const notes = input.notes?.trim();
  return database.entries.add({
    id: newId(),
    exerciseId: input.exerciseId,
    unit: input.unit,
    weight: input.weight,
    reps: input.reps,
    ...(notes ? { notes } : {}),
    ...(input.workoutId ? { workoutId: input.workoutId } : {}),
    timestamp,
    date: localDate(timestamp),
  });
}

/**
 * Changes an entry's max set and notes, and (for a quick-log entry) optionally its day.
 * An entry logged in a workout stays on the workout's day.
 */
export async function updateEntry(
  id: string,
  changes: { weight: number; reps: number; notes?: string; date?: string },
  database: WorkoutDB = db,
) {
  const error = validateMaxSet(changes);
  if (error) throw new Error(error);
  const current = await database.entries.get(id);
  if (!current) throw new Error('Entry not found.');
  const patch: Partial<Entry> = {
    weight: changes.weight,
    reps: changes.reps,
    notes: changes.notes?.trim() || undefined,
  };
  if (changes.date && changes.date !== current.date) {
    if (current.workoutId) throw new Error("This entry is part of a workout; change the workout's day instead.");
    checkDay(changes.date);
    patch.date = changes.date;
    patch.timestamp = timestampForDay(changes.date);
  }
  await database.entries.update(id, patch);
}

export function deleteEntry(id: string, database: WorkoutDB = db) {
  return database.transaction('rw', database.all, () => database.entries.delete(id));
}

// ---- Workouts ----

export function getWorkout(id: string, database: WorkoutDB = db) {
  return database.workouts.get(id);
}

export function getWorkoutByDate(date: string, database: WorkoutDB = db) {
  return database.workouts.where('date').equals(date).first();
}

/** All workouts, newest first. */
export function listWorkouts(database: WorkoutDB = db) {
  return database.workouts.orderBy('date').reverse().toArray();
}

/** Saved workouts, newest first. */
export async function listSavedWorkouts(database: WorkoutDB = db) {
  return (await listWorkouts(database)).filter(isSaved);
}

export function listWorkoutEntries(workoutId: string, database: WorkoutDB = db) {
  return database.entries.where('workoutId').equals(workoutId).toArray();
}

/** The exercises logged in each of the last 30 workouts, most recent first (the builder's frequency dots). */
export async function listRecentWorkoutExercises(database: WorkoutDB = db) {
  const [workouts, entries] = await Promise.all([
    database.workouts.toArray(),
    database.entries.where('workoutId').above('').toArray(),
  ]);
  return recentWorkoutExercises(workouts, entries);
}

function cleanIds(ids: string[]) {
  return [...new Set(ids)];
}

/** Starts the workout for a day (today by default), or plans one for a future day. Only one workout per day. */
export async function createWorkout(
  input: { exerciseIds: string[]; name?: string; date?: string; copiedFrom?: string; saved?: boolean },
  database: WorkoutDB = db,
): Promise<string> {
  const date = input.date ?? localDate();
  checkDay(date, true);
  const exerciseIds = cleanIds(input.exerciseIds);
  if (exerciseIds.length === 0) throw new Error('Pick at least one exercise.');
  if (await getWorkoutByDate(date, database)) throw new Error('There is already a workout for that day.');
  const name = input.name?.trim();
  return database.workouts.add({
    id: newId(),
    date,
    exerciseIds,
    createdAt: Date.now(),
    saved: input.saved ?? true,
    ...(name ? { name } : {}),
    ...(input.copiedFrom != null ? { copiedFrom: input.copiedFrom } : {}),
  });
}

/**
 * Starts a workout (today by default) with the same name and exercises, in the same order,
 * as an earlier one. Each exercise then starts from that workout's sets.
 */
export async function repeatWorkout(
  sourceId: string,
  date?: string,
  database: WorkoutDB = db,
  /** Replace a workout that already exists for that day (and its logged sets). */
  replace = false,
): Promise<string> {
  const day = date ?? localDate();
  return database.transaction('rw', database.all, async () => {
    const source = await database.workouts.get(sourceId);
    if (!source) throw new Error('Workout not found.');
    if (source.date === day) throw new Error('That workout is already on that day.');
    if (replace) {
      const current = await getWorkoutByDate(day, database);
      if (current) await deleteWorkout(current.id, database);
    }
    const existing = new Set((await database.exercises.toArray()).map((e) => e.id));
    return createWorkout(
      {
        exerciseIds: source.exerciseIds.filter((id) => existing.has(id)),
        name: source.name,
        date: day,
        copiedFrom: sourceId,
        // The source is already the saved one, so a repeat doesn't add another copy to the list.
        saved: false,
      },
      database,
    );
  });
}

/**
 * The max set a workout's exercise should start from: the entry in the workout it was
 * repeated from, if there is one, otherwise the most recent entry from outside this workout.
 */
export async function getStartingEntry(workout: Workout, exerciseId: string, database: WorkoutDB = db) {
  if (workout.copiedFrom != null) {
    const fromSource = await database.entries
      .where('workoutId')
      .equals(workout.copiedFrom)
      .filter((e) => e.exerciseId === exerciseId)
      .first();
    if (fromSource) return fromSource;
  }
  return getLastEntryOutside(exerciseId, workout.id, database, workout.date);
}

/**
 * Changes a workout's name, exercise list or day. Removing an exercise also deletes
 * the entry logged for it in this workout; moving the day moves its entries with it.
 */
export async function updateWorkout(
  id: string,
  changes: { exerciseIds?: string[]; name?: string; date?: string; saved?: boolean },
  database: WorkoutDB = db,
) {
  await database.transaction('rw', database.all, async () => {
    const w = await database.workouts.get(id);
    if (!w) throw new Error('Workout not found.');
    const patch: Partial<Workout> = {};
    if (changes.name !== undefined) patch.name = changes.name.trim() || undefined;
    if (changes.saved !== undefined) patch.saved = changes.saved;
    if (changes.exerciseIds) {
      const ids = cleanIds(changes.exerciseIds);
      if (ids.length === 0) throw new Error('A workout needs at least one exercise.');
      const keep = new Set(ids);
      await database.entries
        .where('workoutId')
        .equals(id)
        .filter((e) => !keep.has(e.exerciseId))
        .delete();
      patch.exerciseIds = ids;
    }
    if (changes.date && changes.date !== w.date) {
      // A workout with logged exercises stays on a day that has happened; an empty one can move ahead.
      const logged = await database.entries.where('workoutId').equals(id).count();
      checkDay(changes.date, logged === 0);
      const other = await getWorkoutByDate(changes.date, database);
      if (other && other.id !== id) throw new Error(`There is already a workout on ${changes.date}.`);
      patch.date = changes.date;
      const ts = timestampForDay(changes.date);
      await database.entries.where('workoutId').equals(id).modify({ date: changes.date, timestamp: ts });
    }
    await database.workouts.update(id, patch);
  });
}

/** Deletes a workout and the entries logged in it. */
export function deleteWorkout(id: string, database: WorkoutDB = db) {
  return database.transaction('rw', database.all, async () => {
    await database.entries.where('workoutId').equals(id).delete();
    await database.workouts.delete(id);
  });
}

/** Creates or replaces the entry for one exercise in a workout. */
export async function saveWorkoutEntry(
  workoutId: string,
  exerciseId: string,
  input: { unit: Unit; weight: number; reps: number; notes?: string },
  database: WorkoutDB = db,
): Promise<string> {
  const error = validateMaxSet(input);
  if (error) throw new Error(error);
  return database.transaction('rw', database.workouts, database.entries, async () => {
    const w = await database.workouts.get(workoutId);
    if (!w) throw new Error('Workout not found.');
    if (!w.exerciseIds.includes(exerciseId)) throw new Error('That exercise is not in this workout.');
    if (isPlanned(w)) throw new Error("This workout is planned for a future day. Log it on the day.");
    const existing = await database.entries
      .where('workoutId')
      .equals(workoutId)
      .filter((e) => e.exerciseId === exerciseId)
      .first();
    const notes = input.notes?.trim() || undefined;
    const { weight, reps } = input;
    if (existing) {
      await database.entries.update(existing.id, { unit: input.unit, weight, reps, notes });
      return existing.id;
    }
    return database.entries.add({
      id: newId(),
      exerciseId,
      workoutId,
      unit: input.unit,
      weight,
      reps,
      notes,
      timestamp: timestampForDay(w.date),
      date: w.date,
    });
  });
}

/**
 * The newest entry for an exercise that is not part of the given workout, optionally
 * only from that day or earlier (when filling in a past workout).
 */
export async function getLastEntryOutside(
  exerciseId: string,
  workoutId: string,
  database: WorkoutDB = db,
  onOrBefore?: string,
) {
  return database.entries
    .where('[exerciseId+timestamp]')
    .between([exerciseId, Dexie.minKey], [exerciseId, Dexie.maxKey])
    .reverse()
    .filter((e) => e.workoutId !== workoutId && (!onOrBefore || e.date <= onOrBefore))
    .first();
}

/**
 * The newest entry with a note for an exercise, from outside the given workout and
 * optionally only from that day or earlier: what to remind the person of while logging.
 */
export async function getLastNote(
  exerciseId: string,
  workoutId: string,
  database: WorkoutDB = db,
  onOrBefore?: string,
) {
  return database.entries
    .where('[exerciseId+timestamp]')
    .between([exerciseId, Dexie.minKey], [exerciseId, Dexie.maxKey])
    .reverse()
    .filter((e) => e.workoutId !== workoutId && !!e.notes?.trim() && (!onOrBefore || e.date <= onOrBefore))
    .first();
}

// ---- Backup ----

export interface Backup {
  app: 'workout-tracker';
  version: 5;
  exportedAt: string;
  exercises: Exercise[];
  entries: Entry[];
  workouts: Workout[];
}

const strip = <T extends Tracked>({ updatedAt: _u, dirty: _d, ...rest }: T) => rest;

export async function exportData(database: WorkoutDB = db): Promise<Backup> {
  const [exercises, entries, workouts] = await Promise.all([
    database.exercises.toArray(),
    database.entries.toArray(),
    database.workouts.toArray(),
  ]);
  return {
    app: 'workout-tracker',
    version: 5,
    exportedAt: new Date().toISOString(),
    exercises: exercises.map(strip),
    entries: entries.map(strip),
    workouts: workouts.map(strip),
  };
}

/**
 * Replaces all data with the contents of a backup. Only backups from the max-set version
 * (version 5) can be restored: older ones hold lists of sets, which the app no longer keeps.
 */
export async function importData(data: unknown, database: WorkoutDB = db) {
  const b = data as Partial<Backup> & { version?: number };
  if (!b || b.app !== 'workout-tracker' || !Array.isArray(b.exercises) || !Array.isArray(b.entries)) {
    throw new Error('This file is not a Workout Tracker backup.');
  }
  if (b.version !== 5) {
    throw new Error('This backup is from the older multi-set version of the app and can no longer be restored.');
  }
  const exercises: Exercise[] = b.exercises.map((e) => ({
    id: String(e.id),
    name: String(e.name),
    ...(typeof e.videoUrl === 'string' && e.videoUrl ? { videoUrl: e.videoUrl } : {}),
  }));
  const workouts = (Array.isArray(b.workouts) ? b.workouts : []).map(strip);
  const entries = b.entries.map(strip);
  const exIds = new Set(exercises.map((e) => e.id));
  const woIds = new Set(workouts.map((w) => w.id));
  if (
    entries.some((e) => !exIds.has(e.exerciseId) || validateMaxSet(e) || (e.workoutId != null && !woIds.has(e.workoutId))) ||
    workouts.some((w) => !Array.isArray(w.exerciseIds) || w.exerciseIds.some((x) => !exIds.has(x)))
  ) {
    throw new Error('Backup is damaged: some entries or workouts are invalid or refer to missing items.');
  }
  await database.transaction('rw', database.all, async () => {
    // Deleting row by row (rather than clear) records each delete for sync.
    await database.entries.toCollection().delete();
    await database.workouts.toCollection().delete();
    await database.exercises.toCollection().delete();
    await database.exercises.bulkAdd(exercises);
    await database.workouts.bulkAdd(workouts as Workout[]);
    await database.entries.bulkAdd(entries as Entry[]);
  });
  return { exercises: exercises.length, entries: entries.length, workouts: workouts.length };
}
