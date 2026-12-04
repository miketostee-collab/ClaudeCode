import { useState } from 'react';
import type { Exercise } from '../db';
import { isIsometric } from '../focusArea';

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
  /** Tag isometric holds (default true; off for a list that is all holds). */
  tagIsometric?: boolean;
}

/** Searchable multi-select. Ticking an exercise appends it, so the numbers show workout order. */
export default function ExerciseChecklist({ exercises, selected, onChange, search = true, label = 'Exercises', empty, onInfo, tagIsometric = true }: Props) {
  const [query, setQuery] = useState('');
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
      <ul className="plain-list check-list" role="group" aria-label={label}>
        {shown.map((ex) => {
          const pos = selected.indexOf(ex.id);
          return (
            <li key={ex.id} className={pos >= 0 ? 'check-item on' : 'check-item'}>
              <label className={pos >= 0 ? 'check-row on' : 'check-row'}>
                <input type="checkbox" checked={pos >= 0} onChange={() => toggle(ex.id)} />
                <span className="check-badge" aria-hidden>{pos >= 0 ? pos + 1 : ''}</span>
                <span>
                  {ex.name}
                  {tagIsometric && isIsometric(ex) && <span className="iso-tag">Isometric</span>}
                </span>
              </label>
              {onInfo && (
                <button type="button" className="check-info" onClick={() => onInfo(ex.id)} aria-label={`About ${ex.name}`}>
                  <span className="info-dot" aria-hidden>i</span>
                </button>
              )}
            </li>
          );
        })}
        {shown.length === 0 && (
          <li className="muted small check-empty">{q || !empty ? 'No exercises match. Add new ones on the Exercises tab.' : empty}</li>
        )}
      </ul>
    </div>
  );
}
