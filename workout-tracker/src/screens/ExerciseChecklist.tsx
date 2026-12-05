import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { listRecentWorkoutExercises, type Exercise } from '../db';
import { exerciseTag, groupByKind } from '../focusArea';
import { FREQUENCY_WORKOUTS, frequencyDots } from '../frequency';

interface Props {
  exercises: Exercise[];
  /** Selected ids in the order they will appear in the workout. */
  selected: string[];
  onChange: (ids: string[]) => void;
  /** Show the search box (default true). */
  search?: boolean;
  /** Accessible name of the list (default "Exercises"). */
  label?: string;
  /** Shown when the list is empty and nothing is searched. */
  empty?: string;
  /** If set, each row gets an info button that opens that exercise's guide. */
  onInfo?: (id: string) => void;
  /** A category tag not to show, for a list that is all holds or all stretches. */
  hideTag?: string;
  /** Group the list under Weight / Isometric / Stretch exercises headings (tags then left off). */
  sections?: boolean;
}

/** Searchable multi-select. Ticking an exercise appends it, so the numbers show workout order. */
export default function ExerciseChecklist({ exercises, selected, onChange, search = true, label = 'Exercises', empty, onInfo, hideTag, sections = false }: Props) {
  const [query, setQuery] = useState('');
  const recent = useLiveQuery(() => listRecentWorkoutExercises(), []);
  const q = query.trim().toLowerCase();
  const shown = q ? exercises.filter((e) => e.name.toLowerCase().includes(q)) : exercises;

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div className="stack checklist">
      {search && (
      <input
        className="text-input"
        type="search"
        placeholder="Search exercises"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search exercises"
      />
      )}
      {recent && recent.length > 0 && shown.length > 0 && (
        <p className="muted small freq-hint">
          <span className="freq-dot on" aria-hidden /> Dots are your last {Math.min(recent.length, FREQUENCY_WORKOUTS)} workouts, newest top left, filled where you did the exercise.
        </p>
      )}
      {sections && shown.length > 0 ? (
        groupByKind(shown).map((g) => (
          <div key={g.section} className="check-section">
            <div className="check-section-title">
              {g.section} <span className="muted small">· {g.exercises.length}</span>
            </div>
            {rows(g.exercises, `${label}: ${g.section}`, true)}
          </div>
        ))
      ) : (
        rows(shown, label, false)
      )}
    </div>
  );

  function rows(list: Exercise[], groupLabel: string, untagged: boolean) {
    return (
      <ul className="plain-list check-list" role="group" aria-label={groupLabel}>
        {list.map((ex) => {
          const pos = selected.indexOf(ex.id);
          return (
            <li key={ex.id} className={pos >= 0 ? 'check-item on' : 'check-item'}>
              <label className={pos >= 0 ? 'check-row on' : 'check-row'}>
                <input type="checkbox" checked={pos >= 0} onChange={() => toggle(ex.id)} />
                <span className="check-badge" aria-hidden>{pos >= 0 ? pos + 1 : ''}</span>
                <span>
                  {ex.name}
                  {!untagged && <Tag exercise={ex} hide={hideTag} />}
                </span>
                {recent && <FrequencyDots recent={recent} exerciseId={ex.id} />}
              </label>
              {onInfo && (
                <button type="button" className="check-info" onClick={() => onInfo(ex.id)} aria-label={`About ${ex.name}`}>
                  <span className="info-dot" aria-hidden>i</span>
                </button>
              )}
            </li>
          );
        })}
        {list.length === 0 && (
          <li className="muted small check-empty">{q || !empty ? 'No exercises match. Add new ones on the Exercises tab.' : empty}</li>
        )}
      </ul>
    );
  }
}

/**
 * A 3 × 10 grid of small dots, one per recent workout (most recent first, reading left to
 * right, top row first): filled where the exercise was logged in that workout, faint where
 * there is no workout yet.
 */
function FrequencyDots({ recent, exerciseId }: { recent: Set<string>[]; exerciseId: string }) {
  const dots = frequencyDots(recent, exerciseId);
  const done = dots.filter(Boolean).length;
  const of = Math.min(recent.length, FREQUENCY_WORKOUTS);
  return (
    <span className="freq-dots" role="img" aria-label={`In ${done} of your last ${of} workouts`}>
      {dots.map((d, i) => (
        <span key={i} className={d ? 'freq-dot on' : d === null ? 'freq-dot none' : 'freq-dot'} />
      ))}
    </span>
  );
}

/** The Isometric or Stretch tag after an exercise's name, if it has one (and it isn't `hide`). */
export function Tag({ exercise, hide }: { exercise: Pick<Exercise, 'id' | 'name'>; hide?: string }) {
  const tag = exerciseTag(exercise);
  if (!tag || tag === hide) return null;
  return <span className={tag === 'Stretch' ? 'iso-tag stretch-tag' : 'iso-tag'}>{tag}</span>;
}
