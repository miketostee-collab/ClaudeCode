import { useLayoutEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  createWorkout,
  deleteWorkout,
  getLastNote,
  getStartingEntry,
  getWorkout,
  getWorkoutByDate,
  listEntries,
  listWorkoutEntries,
  listSavedWorkouts,
  listWorkouts,
  localDate,
  isPlanned,
  repeatWorkout,
  isSaved,
  saveWorkoutEntry,
  updateWorkout,
  type Entry,
  type Exercise,
  type Unit,
  type Workout,
} from '../db';
import { formatDate, formatMaxSet, relativeDay, usePref } from '../prefs';
import { BUILDER_FOCUSES, ISOMETRIC, STRETCH, focusName, isTimed, shortlist, type BuilderFocus } from '../focusArea';
import ExerciseChecklist from './ExerciseChecklist';
import { ExerciseDetail } from './ExercisesScreen';
import HistoryChart from './HistoryChart';
import PlateCalculator from './PlateCalculator';
import MaxSetEditor, { maxSetComplete, maxSetFrom, toMaxSet, type MaxSetInput } from './MaxSetEditor';

interface Props {
  exercises: Exercise[];
  unit: Unit;
}

export default function WorkoutScreen({ exercises, unit }: Props) {
  const [view, setView] = useState<'today' | 'previous'>('today');
  const today = localDate();
  // The day being shown on the first tab: today, a past day being filled in or edited,
  // or a future day being planned.
  const [day, setDay] = useState(today);
  const openDay = (d: string) => {
    setDay(d);
    setView('today');
  };

  return (
    <div className="stack">
      <div className="segmented" role="tablist" aria-label="Workouts">
        <button role="tab" aria-selected={view === 'today'} className={view === 'today' ? 'seg active' : 'seg'} onClick={() => setView('today')}>
          {day === today ? 'Today' : formatDate(day)}
        </button>
        <button role="tab" aria-selected={view === 'previous'} className={view === 'previous' ? 'seg active' : 'seg'} onClick={() => setView('previous')}>
          Previous
        </button>
      </div>
      {view === 'today' ? (
        <>
          <DayPicker day={day} today={today} onChange={setDay} />
          <DayWorkout key={day} day={day} exercises={exercises} unit={unit} onMoved={setDay} />
        </>
      ) : (
        <PreviousWorkouts exercises={exercises} onRepeated={() => openDay(today)} onEdit={openDay} />
      )}
    </div>
  );
}

function nameMap(exercises: Exercise[]) {
  return new Map(exercises.map((e) => [e.id, e.name]));
}

function shiftDay(day: string, by: number) {
  const [y, m, d] = day.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + by, 12).getTime());
}

/** Choose which day to log or plan: step back and forward, or pick a date. */
function DayPicker({ day, today, onChange }: { day: string; today: string; onChange: (d: string) => void }) {
  return (
    <div className="day-picker">
      <button className="secondary day-step" onClick={() => onChange(shiftDay(day, -1))} aria-label="Previous day">
        ‹
      </button>
      <input
        className="text-input day-input"
        type="date"
        value={day}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        aria-label="Workout day"
      />
      <button className="secondary day-step" onClick={() => onChange(shiftDay(day, 1))} aria-label="Next day">
        ›
      </button>
      {day !== today && (
        <button className="link day-today" onClick={() => onChange(today)}>
          Back to today
        </button>
      )}
    </div>
  );
}

// ---------------- One day's workout ----------------

function DayWorkout({ day, exercises, unit, onMoved }: Props & { day: string; onMoved: (day: string) => void }) {
  const data = useLiveQuery(async () => {
    const workout = await getWorkoutByDate(day);
    const entries = workout ? await listWorkoutEntries(workout.id) : [];
    return { workout, entries };
  }, [day]);
  const [editing, setEditing] = useState(false);

  if (!data) return <p className="muted">Loading…</p>;
  if (!data.workout) return <StartWorkout day={day} exercises={exercises} />;
  if (editing) {
    return (
      <EditWorkout
        workout={data.workout}
        entries={data.entries}
        exercises={exercises}
        onDone={(movedTo) => {
          setEditing(false);
          if (movedTo) onMoved(movedTo);
        }}
      />
    );
  }
  return <ActiveWorkout key={data.workout.id} workout={data.workout} entries={data.entries} exercises={exercises} unit={unit} onEdit={() => setEditing(true)} />;
}

function StartWorkout({ day, exercises }: { day: string; exercises: Exercise[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState('');
  // Any number of focus areas; the shortlist is every exercise that trains one of them.
  const [focus, setFocus] = useState<BuilderFocus[]>([]);
  const [showOthers, setShowOthers] = useState(false);
  const focused = focus.length > 0;
  const { matches, others } = focused ? shortlist(exercises, focus) : { matches: [], others: exercises };
  const otherPicked = others.filter((e) => selected.includes(e.id)).length;
  const focusLabel = focusName(focus);

  function toggleFocus(f: BuilderFocus) {
    const next = focus.includes(f) ? focus.filter((a) => a !== f) : [...focus, f];
    // Name the workout after its focus unless you've typed your own name.
    if (!name.trim() || name === focusLabel) setName(focusName(next));
    setFocus(next);
  }
  const [error, setError] = useState<string | null>(null);
  const [save, setSave] = useState(true);
  // Build a new workout or repeat a saved one; remembered on this phone.
  const [mode, setMode] = usePref<'build' | 'saved'>('startMode', 'build');
  const showing = mode === 'build' ? 'build' : 'saved';
  // An exercise opened from the list to read its guide; your picks stay while you look.
  const [viewing, setViewing] = useState<string | null>(null);
  const scrollBack = useRef(0);
  useLayoutEffect(() => {
    window.scrollTo(0, viewing ? 0 : scrollBack.current);
  }, [viewing]);
  const saved = useLiveQuery(async () => {
    const ws = (await listSavedWorkouts()).filter((w) => w.date !== day);
    const entries = await Promise.all(ws.map((w) => listWorkoutEntries(w.id)));
    return ws.map((w, i) => ({ w, entries: entries[i] }));
  }, [day]);
  const isToday = day === localDate();
  const planning = isPlanned({ date: day });

  function openExercise(id: string) {
    scrollBack.current = window.scrollY;
    setViewing(id);
  }
  const viewed = viewing ? exercises.find((e) => e.id === viewing) : undefined;
  if (viewed) {
    return (
      <ExerciseDetail
        exercise={viewed}
        onBack={() => setViewing(null)}
        backLabel={isToday ? "‹ Back to today's workout" : '‹ Back to your workout'}
        browseOnly
      />
    );
  }

  async function start() {
    try {
      await createWorkout({ exerciseIds: selected, name, date: day, saved: save });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <div className="segmented" role="tablist" aria-label="New workout">
        <button role="tab" aria-selected={showing === 'build'} className={showing === 'build' ? 'seg active' : 'seg'} onClick={() => setMode('build')}>
          Build new
        </button>
        <button role="tab" aria-selected={showing === 'saved'} className={showing === 'saved' ? 'seg active' : 'seg'} onClick={() => setMode('saved')}>
          Saved workouts
        </button>
      </div>

      {showing === 'saved' && (
        <section className="card stack repeat-card">
          <div>
            <div className="card-kicker">Saved workouts</div>
            <p className="muted small">
              Tap Repeat for the same exercises, pre-filled with that day's max weight and reps. Just update the numbers.
            </p>
          </div>
          {!saved ? (
            <p className="muted small">Loading…</p>
          ) : saved.length === 0 ? (
            <p className="muted small">No saved workouts yet. Tick “Save this workout” when you build one.</p>
          ) : (
            saved.map(({ w, entries }) => (
              <RepeatOption key={w.id} day={day} workout={w} entries={entries} exercises={exercises} onError={setError} canUnsave />
            ))
          )}
          {error && <div className="error" role="alert">{error}</div>}
        </section>
      )}

      {showing === 'build' && (
      <section className="card stack">
        <div className="card-kicker">{isToday
            ? `Start today's workout · ${formatDate(day)}`
            : planning
              ? `Plan a workout for ${formatDate(day)}`
              : `Add a workout for ${formatDate(day)}`}</div>
        <span className="label" id="focus-label">
          Focus areas <span className="muted small">· pick one or more</span>
        </span>
        <div className="focus-grid" role="group" aria-labelledby="focus-label">
          {BUILDER_FOCUSES.map((f) => (
            <button
              key={f}
              aria-pressed={focus.includes(f)}
              className={['focus-option', (f === ISOMETRIC || f === STRETCH) && 'focus-extra', focus.includes(f) && 'on'].filter(Boolean).join(' ')}
              onClick={() => toggleFocus(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="field">
          <span className="label">Name (optional)</span>
          <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Push day" />
        </label>
        {focused ? (
          <>
            <span className="label">
              {focusLabel} exercises · {isToday ? "pick today's" : planning ? "pick the ones you'll do" : 'pick the ones you did'}
            </span>
            <ExerciseChecklist
              exercises={matches}
              selected={selected}
              onChange={setSelected}
              search={false}
              label={`${focusLabel} exercises`}
              sections
              empty={`No ${focusLabel.toLowerCase()} exercises yet. Add one on the Exercises tab, or pick from other muscle groups below.`}
              onInfo={openExercise}
            />
          </>
        ) : (
          <p className="muted small">Pick one or more focus areas, or Isometric for static holds or Stretch for stretches, to see a shortlist of exercises for them.</p>
        )}
        <button className="link repeat-toggle" onClick={() => setShowOthers(!showOthers)} aria-expanded={showOthers}>
          {focused ? '+ Add exercises from other muscle groups' : 'Or pick from all exercises'}
          {otherPicked > 0 ? ` (${otherPicked} picked)` : ''} {showOthers ? '▴' : '▾'}
        </button>
        {showOthers && (
          <ExerciseChecklist exercises={others} selected={selected} onChange={setSelected} label={focused ? 'Other exercises' : 'Exercises'} onInfo={openExercise} sections />
        )}
        <ul className="plain-list check-list" aria-label="Save">
          <li>
            <label className={save ? 'check-row on' : 'check-row'}>
              <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} />
              <span className="check-badge" aria-hidden>{save ? '✓' : ''}</span>
              <span>
                Save this workout
                <span className="muted small save-hint">Listed under Saved workouts to repeat later</span>
              </span>
            </label>
          </li>
        </ul>
        {error && <div className="error" role="alert">{error}</div>}
        {/* Only float the button once something is picked. */}
        <div className={selected.length > 0 ? 'sticky-action' : undefined}>
          <button className="primary full" disabled={selected.length === 0} onClick={start}>
            {selected.length === 0
              ? 'Pick at least one exercise'
              : `${isToday ? 'Start workout' : planning ? 'Plan workout' : 'Add workout'} · ${selected.length} exercise${selected.length === 1 ? '' : 's'}`}
          </button>
        </div>
      </section>
      )}
    </>
  );
}

/** One previous workout with a one-tap Repeat button. */
function RepeatOption({
  day,
  workout,
  entries,
  exercises,
  onError,
  onRepeated,
  replaceLogged,
  canUnsave,
}: {
  /** The day the repeat goes on. */
  day: string;
  workout: Workout;
  entries: Entry[];
  exercises: Exercise[];
  onError: (msg: string) => void;
  onRepeated?: () => void;
  /** If set, that day's workout already exists and will be replaced; the number of exercises logged in it. */
  replaceLogged?: number;
  /** Offer to take it off the Saved workouts list. */
  canUnsave?: boolean;
}) {
  const names = nameMap(exercises);
  const logged = new Map(entries.map((e) => [e.exerciseId, e]));
  const today = localDate();
  const items = workout.exerciseIds.filter((id) => names.has(id));

  async function repeat() {
    try {
      const which = day === localDate() ? "today's workout" : `the workout on ${formatDate(day)}`;
      if (replaceLogged && !confirm(`Replace ${which}? The ${replaceLogged} exercise${replaceLogged === 1 ? '' : 's'} logged in it will be removed.`)) return;
      await repeatWorkout(workout.id, day, undefined, replaceLogged !== undefined);
      onRepeated?.();
    } catch (err) {
      onError((err as Error).message);
    }
  }

  return (
    <div className="repeat-option">
      <div className="repeat-info">
        <strong>{workout.name || formatDate(workout.date)}</strong>
        <span className="muted small">
          {workout.name ? `${relativeDay(workout.date, today)} · ` : relativeDay(workout.date, today) !== formatDate(workout.date) ? `${relativeDay(workout.date, today)} · ` : ''}
          {items.length} exercise{items.length === 1 ? '' : 's'}
        </span>
        <ul className="repeat-list">
          {items.map((id) => (
            <li key={id}>
              {names.get(id)}
              {logged.has(id) && <span className="muted"> · {formatMaxSet(logged.get(id)!)}</span>}
            </li>
          ))}
        </ul>
        {canUnsave && (
          <button
            className="link unsave-link"
            onClick={() => updateWorkout(workout.id, { saved: false }).catch((err) => onError((err as Error).message))}
            aria-label={`Remove ${workout.name || formatDate(workout.date)} from saved workouts`}
          >
            Remove from saved
          </button>
        )}
      </div>
      <button className="primary shrink" onClick={repeat} aria-label={`Repeat ${workout.name || formatDate(workout.date)}`}>
        Repeat
      </button>
    </div>
  );
}

function ActiveWorkout({
  workout,
  entries,
  exercises,
  unit,
  onEdit,
}: {
  workout: Workout;
  entries: Entry[];
  exercises: Exercise[];
  unit: Unit;
  onEdit: () => void;
}) {
  const names = nameMap(exercises);
  const planned = isPlanned(workout);
  const byExercise = new Map(entries.map((e) => [e.exerciseId, e]));
  const done = workout.exerciseIds.filter((id) => byExercise.has(id)).length;
  const firstOpen = workout.exerciseIds.find((id) => !byExercise.has(id)) ?? null;
  const [open, setOpen] = useState<string | null>(firstOpen);
  // An exercise's guide or the weight calculator, opened while logging. The workout stays
  // mounted underneath (only hidden), so half-typed weights and reps are still there on return.
  const [aside, setAside] = useState<Aside | null>(null);
  const scrollBack = useRef(0);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    window.scrollTo(0, aside ? 0 : scrollBack.current);
  }, [aside]);
  function openAside(a: Aside) {
    scrollBack.current = window.scrollY;
    setAside(a);
  }
  const backLabel = workout.date === localDate() ? "‹ Back to today's workout" : '‹ Back to your workout';
  const asideExercise = aside?.kind === 'exercise' ? exercises.find((e) => e.id === aside.id) : undefined;
  const showAside = aside?.kind === 'calc' || asideExercise !== undefined;

  async function remove() {
    if (!confirm(`Delete the workout for ${workout.date === localDate() ? 'today' : formatDate(workout.date)} and the ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} logged in it?`)) return;
    await deleteWorkout(workout.id);
  }

  return (
    <>
      {aside?.kind === 'calc' && <PlateCalculator onBack={() => setAside(null)} backLabel={backLabel} initialWeight={aside.weight} />}
      {asideExercise && <ExerciseDetail exercise={asideExercise} onBack={() => setAside(null)} backLabel={backLabel} browseOnly />}
      <div style={{ display: showAside ? 'none' : 'contents' }}>
      <section className="card workout-head">
        <div>
          <div className="card-kicker">
            {workout.date === localDate()
              ? `Today · ${formatDate(workout.date)}`
              : planned
                ? `Planned · ${relativeDay(workout.date, localDate())}${relativeDay(workout.date, localDate()) !== formatDate(workout.date) ? ` · ${formatDate(workout.date)}` : ''}`
                : formatDate(workout.date)}
          </div>
          <div className="workout-title">{workout.name || (workout.date === localDate() ? "Today's workout" : planned ? 'Planned workout' : 'Workout')}</div>
          {workout.copiedFrom != null && <RepeatedFrom id={workout.copiedFrom} />}
          <button
            className={isSaved(workout) ? 'link save-toggle on' : 'link save-toggle'}
            onClick={() => updateWorkout(workout.id, { saved: !isSaved(workout) })}
            aria-pressed={isSaved(workout)}
          >
            {isSaved(workout) ? '★ Saved' : '☆ Save this workout'}
          </button>
          {planned ? (
            <div className="muted small">
              {workout.exerciseIds.length} exercise{workout.exerciseIds.length === 1 ? '' : 's'} planned · log them on the day
            </div>
          ) : (
            <>
              <div className="muted small">
                {done} of {workout.exerciseIds.length} exercises logged
              </div>
              <div className="progress" aria-hidden>
                <div style={{ width: `${(done / Math.max(1, workout.exerciseIds.length)) * 100}%` }} />
              </div>
            </>
          )}
        </div>
        <button className="secondary shrink" onClick={onEdit}>
          Edit
        </button>
      </section>

      {workout.exerciseIds.map((id, i) => (
        <WorkoutExerciseCard
          key={id}
          index={i}
          workout={workout}
          exerciseId={id}
          name={names.get(id) ?? 'Deleted exercise'}
          entry={byExercise.get(id)}
          unit={unit}
          open={open === id}
          onToggle={() => setOpen(open === id ? null : id)}
          onSaved={() => {
            // Move on to the next exercise that still needs logging.
            const next = workout.exerciseIds.find((x) => x !== id && !byExercise.has(x));
            setOpen(next ?? null);
          }}
          onInfo={() => openAside({ kind: 'exercise', id })}
          onCalculator={(weight) => openAside({ kind: 'calc', weight })}
        />
      ))}

      {!planned && done === workout.exerciseIds.length && <p className="success center">✓ All exercises logged. Nice work.</p>}

      <RepeatInstead workout={workout} logged={done} exercises={exercises} />

      <button className="link danger-text center-link" onClick={remove}>
        {workout.date === localDate() ? "Delete today's workout" : planned ? 'Delete this planned workout' : 'Delete this workout'}
      </button>
      </div>
    </>
  );
}

type Aside = { kind: 'exercise'; id: string } | { kind: 'calc'; weight?: string };

/** Lets you swap today's workout for a repeat of a previous one, even after starting. */
function RepeatInstead({ workout, logged, exercises }: { workout: Workout; logged: number; exercises: Exercise[] }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recent = useLiveQuery(async () => {
    // Only workouts that have happened; planned ones aren't offered as a source.
    const ws = (await listWorkouts()).filter((w) => w.date !== workout.date && !isPlanned(w)).slice(0, 5);
    const entries = await Promise.all(ws.map((w) => listWorkoutEntries(w.id)));
    return ws.map((w, i) => ({ w, entries: entries[i] }));
  }, [workout.date]);

  if (!recent || recent.length === 0) return null;
  return (
    <section className="card stack">
      <button className="link repeat-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        ↻ Repeat a previous workout instead {open ? '▴' : '▾'}
      </button>
      {open && (
        <>
          <p className="muted small">
            Replaces this workout with the same exercises as the one you pick
            {logged > 0 ? `. The ${logged} exercise${logged === 1 ? '' : 's'} logged in it will be removed.` : '.'}
          </p>
          {recent.map(({ w, entries }) => (
            <RepeatOption key={w.id} day={workout.date} workout={w} entries={entries} exercises={exercises} onError={setError} replaceLogged={logged} />
          ))}
          {error && <div className="error" role="alert">{error}</div>}
        </>
      )}
    </section>
  );
}

function RepeatedFrom({ id }: { id: string }) {
  const source = useLiveQuery(async () => ({ w: await getWorkout(id) }), [id]);
  if (!source?.w) return null;
  return <div className="muted small">Repeated from {formatDate(source.w.date)}</div>;
}

function WorkoutExerciseCard({
  index,
  workout,
  exerciseId,
  name,
  entry,
  unit,
  open,
  onToggle,
  onSaved,
  onInfo,
  onCalculator,
}: {
  index: number;
  workout: Workout;
  exerciseId: string;
  name: string;
  entry: Entry | undefined;
  unit: Unit;
  open: boolean;
  onToggle: () => void;
  onSaved: () => void;
  onInfo: () => void;
  onCalculator: (weight?: string) => void;
}) {
  const iso = isTimed({ id: exerciseId, name });
  // "Last: … · 3 days ago" counts from today for a planned workout, from its day otherwise.
  const today = localDate();
  const ref = workout.date > today ? today : workout.date;
  // What this exercise starts from: the repeated workout's max set, else the last time it was done.
  const last = useLiveQuery(async () => ({ e: await getStartingEntry(workout, exerciseId) }), [exerciseId, workout.id, workout.copiedFrom]);

  return (
    <section className={entry ? 'card wx done' : 'card wx'}>
      <button className="wx-head" onClick={onToggle} aria-expanded={open}>
        <span className={entry ? 'wx-num done' : 'wx-num'}>{entry ? '✓' : index + 1}</span>
        <span className="wx-main">
          <strong>{name}</strong>
          <span className="muted small">
            {entry
              ? formatMaxSet(entry, iso)
              : last?.e
                ? `Last: ${formatMaxSet(last.e, iso)} · ${relativeDay(last.e.date, ref)}`
                : 'No history yet'}
          </span>
        </span>
        <span className="wx-chev" aria-hidden>{open ? '▴' : '▾'}</span>
      </button>
      {open && last && (
        <WorkoutEntryForm
          key={entry?.id ?? 'new'}
          workout={workout}
          exerciseId={exerciseId}
          entry={entry}
          last={last.e}
          unit={unit}
          isometric={iso}
          onSaved={onSaved}
          onInfo={onInfo}
          onCalculator={onCalculator}
        />
      )}
      {open && <ExerciseHistory exerciseId={exerciseId} day={workout.date} unit={unit} />}
    </section>
  );
}

/** The History tab's chart for one exercise, up to the workout's day. */
function ExerciseHistory({ exerciseId, day, unit }: { exerciseId: string; day: string; unit: Unit }) {
  const entries = useLiveQuery(async () => (await listEntries(exerciseId)).filter((e) => e.date <= day), [exerciseId, day]);
  if (!entries || entries.length === 0) return null;
  return (
    <div className="wx-chart">
      <HistoryChart entries={entries} unit={unit} embedded />
    </div>
  );
}

function WorkoutEntryForm({
  workout,
  exerciseId,
  entry,
  last,
  unit,
  isometric,
  onSaved,
  onInfo,
  onCalculator,
}: {
  workout: Workout;
  exerciseId: string;
  entry: Entry | undefined;
  last: Entry | undefined;
  unit: Unit;
  isometric: boolean;
  onSaved: () => void;
  onInfo: () => void;
  onCalculator: (weight?: string) => void;
}) {
  // Editing keeps the entry's own unit; a new entry uses the current setting, pre-filled from last time.
  const formUnit = entry?.unit ?? unit;
  const [rows, setRows] = useState<MaxSetInput>(() => maxSetFrom(entry ?? last, formUnit));
  const [notes, setNotes] = useState(entry?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  // The note from the last time this exercise was done, as a reminder (seat height, grip, how it felt).
  const planned = isPlanned(workout);
  const today = localDate();
  const lastNote = useLiveQuery(
    async () => ({ e: await getLastNote(exerciseId, workout.id, undefined, workout.date) }),
    [exerciseId, workout.id, workout.date],
  )?.e;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      await saveWorkoutEntry(workout.id, exerciseId, { unit: formUnit, ...toMaxSet(rows), notes });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="stack wx-body" onSubmit={save}>
      <div className="wx-links">
        <button type="button" className="link" onClick={onInfo}>
          <span className="info-dot" aria-hidden>i</span>
          Exercise info
        </button>
        <button
          type="button"
          className="link"
          // The calculator is in kg, so only a kg weight carries over.
          onClick={() => onCalculator(formUnit === 'kg' && rows.weight.trim() !== '' ? rows.weight.trim() : undefined)}
        >
          <span className="plate-icon" aria-hidden />
          Weight calculator
        </button>
      </div>
      {lastNote && (
        <div className="last-note">
          <span className="last-note-label">Last note · {relativeDay(lastNote.date, planned ? today : workout.date)}</span>
          <span className="last-note-text">{lastNote.notes}</span>
        </div>
      )}
      {planned ? (
        // Nothing is logged ahead of time, so a planned workout never counts as done.
        <p className="muted small planned-note">Planned for {formatDate(workout.date)}. Log your max set on the day.</p>
      ) : (
        <>
          <MaxSetEditor value={rows} onChange={setRows} unit={formUnit} seconds={isometric} />
          <input className="text-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional)" aria-label="Notes" />
          {error && <div className="error" role="alert">{error}</div>}
          <button className="primary" type="submit" disabled={!maxSetComplete(rows)}>
            {entry ? 'Update' : 'Save'}
          </button>
        </>
      )}
    </form>
  );
}

function EditWorkout({
  workout,
  entries,
  exercises,
  onDone,
}: {
  workout: Workout;
  entries: Entry[];
  exercises: Exercise[];
  /** Called when finished; with the new day if the workout was moved. */
  onDone: (movedTo?: string) => void;
}) {
  const names = nameMap(exercises);
  const [selected, setSelected] = useState<string[]>(workout.exerciseIds);
  const [name, setName] = useState(workout.name ?? '');
  const [date, setDate] = useState(workout.date);
  const [error, setError] = useState<string | null>(null);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= selected.length) return;
    const next = [...selected];
    [next[i], next[j]] = [next[j], next[i]];
    setSelected(next);
  };

  async function save() {
    const losing = entries.filter((e) => !selected.includes(e.exerciseId));
    if (
      losing.length &&
      !confirm(`This removes what you logged for ${losing.map((e) => names.get(e.exerciseId)).join(', ')}. Continue?`)
    )
      return;
    try {
      await updateWorkout(workout.id, { exerciseIds: selected, name, date });
      onDone(date !== workout.date ? date : undefined);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section className="card stack">
      <div className="card-kicker">Edit workout</div>
      <label className="field">
        <span className="label">Name (optional)</span>
        <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Push day" />
      </label>
      <label className="field">
        <span className="label">Date</span>
        {/* A workout with nothing logged can move to a future day; a logged one stays on a day that has happened. */}
        <input className="text-input" type="date" value={date} max={entries.length > 0 ? localDate() : undefined} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </label>
      {selected.length > 0 && (
        <>
          <span className="label">Order</span>
          <ol className="plain-list">
            {selected.map((id, i) => (
              <li key={id} className="list-row">
                <span>
                  {i + 1}. {names.get(id)}
                </span>
                <span className="row tight">
                  <button className="link" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${names.get(id)} up`}>
                    ↑
                  </button>
                  <button className="link" onClick={() => move(i, 1)} disabled={i === selected.length - 1} aria-label={`Move ${names.get(id)} down`}>
                    ↓
                  </button>
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
      <span className="label">Exercises</span>
      <ExerciseChecklist exercises={exercises} selected={selected} onChange={setSelected} sections />
      {error && <div className="error" role="alert">{error}</div>}
      <div className="row sticky-action">
        <button className="secondary" onClick={() => onDone()}>
          Cancel
        </button>
        <button className="primary" onClick={save} disabled={selected.length === 0}>
          Save changes
        </button>
      </div>
    </section>
  );
}

// ---------------- Previous ----------------

function PreviousWorkouts({
  exercises,
  onRepeated,
  onEdit,
}: {
  exercises: Exercise[];
  onRepeated: () => void;
  /** Opens that day's workout to edit it. */
  onEdit: (date: string) => void;
}) {
  const today = localDate();
  const names = nameMap(exercises);
  const data = useLiveQuery(async () => {
    const [workouts, todays] = await Promise.all([listWorkouts(), getWorkoutByDate(today)]);
    // Planned (future) workouts haven't happened, so they're listed apart, soonest first.
    const past = workouts.filter((w) => w.date < today);
    const planned = workouts.filter((w) => w.date > today).reverse();
    const entries = await Promise.all(past.map((w) => listWorkoutEntries(w.id)));
    const todayLogged = todays ? (await listWorkoutEntries(todays.id)).length : null;
    return { items: past.map((w, i) => ({ w, entries: entries[i] })), planned, todayLogged };
  }, [today]);

  if (!data) return <p className="muted">Loading…</p>;
  const plannedCard = data.planned.length > 0 && (
    <section className="card stack">
      <div className="card-kicker">Planned</div>
      <ul className="plain-list">
        {data.planned.map((w) => (
          <li key={w.id} className="list-row">
            <span>
              <strong>{w.name || 'Planned workout'}</strong>
              <span className="muted small">
                {' '}
                · {relativeDay(w.date, today)}
                {relativeDay(w.date, today) !== formatDate(w.date) ? ` · ${formatDate(w.date)}` : ''} · {w.exerciseIds.length} exercise
                {w.exerciseIds.length === 1 ? '' : 's'}
              </span>
            </span>
            <button className="secondary shrink" onClick={() => onEdit(w.date)} aria-label={`Open the workout planned for ${formatDate(w.date)}`}>
              Open
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
  if (data.items.length === 0)
    return (
      <>
        {plannedCard}
        <p className="muted center">No previous workouts yet. To add a past one, go back to the first tab and pick its date.</p>
      </>
    );

  return (
    <>
      {plannedCard}
      {data.items.map(({ w, entries }) => {
        const byExercise = new Map(entries.map((e) => [e.exerciseId, e]));
        return (
          <section key={w.id} className="card stack">
            <div>
              <div className="card-kicker">{relativeDay(w.date, today)}{relativeDay(w.date, today) !== formatDate(w.date) ? ` · ${formatDate(w.date)}` : ''}</div>
              {w.name && <div className="workout-title">{w.name}</div>}
            </div>
            <ul className="plain-list">
              {w.exerciseIds.map((id) => {
                const e = byExercise.get(id);
                return (
                  <li key={id} className="prev-row">
                    <strong>{names.get(id) ?? 'Deleted exercise'}</strong>
                    {e ? (
                      <div className="small">Max set: {formatMaxSet(e)}</div>
                    ) : (
                      <div className="muted small">Not logged</div>
                    )}
                    {e?.notes && <div className="muted small">{e.notes}</div>}
                  </li>
                );
              })}
            </ul>
            <div className="row tight">
              <button
                className="primary shrink"
                onClick={async () => {
                  const n = data.todayLogged;
                  if (n && !confirm(`Replace today's workout? The ${n} exercise${n === 1 ? '' : 's'} you've logged today will be removed.`)) return;
                  await repeatWorkout(w.id, undefined, undefined, n !== null);
                  onRepeated();
                }}
              >
                Repeat today
              </button>
              <button className="secondary shrink" onClick={() => onEdit(w.date)}>
                Edit
              </button>
              <button
                className="link danger-text"
                onClick={async () => {
                  if (confirm(`Delete the workout from ${formatDate(w.date)} and what was logged in it?`)) await deleteWorkout(w.id);
                }}
              >
                Delete
              </button>
            </div>
          </section>
        );
      })}
    </>
  );
}
