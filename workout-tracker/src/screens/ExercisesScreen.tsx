import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  addExercise,
  countEntries,
  deleteExercise,
  listEntries,
  localDate,
  renameExercise,
  setExerciseVideo,
  type Exercise,
} from '../db';
import { guideFor, photosFor } from '../exerciseGuide';
import { embedUrl, formatLength, thumbnailUrl, videoFor } from '../exerciseVideos';
import { MuscleDiagram } from './MuscleDiagram';
import { exerciseTag, isTimed } from '../focusArea';
import { Tag } from './ExerciseChecklist';
import { formatMaxSet, relativeDay, usePref } from '../prefs';

export default function ExercisesScreen({ exercises }: { exercises: Exercise[] }) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  // Show every exercise, or only the isometric holds, or only the stretches; remembered on this phone.
  const [kind, setKind] = usePref<'all' | 'isometric' | 'stretch'>('exerciseKind', 'all');
  const [viewing, setViewing] = useState<string | null>(null);

  const open = exercises.find((e) => e.id === viewing);
  if (open) return <ExerciseDetail exercise={open} onBack={() => setViewing(null)} />;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    try {
      await addExercise(name);
      setName('');
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const q = query.trim().toLowerCase();
  const shown = exercises.filter((ex) => {
    const tag = exerciseTag(ex);
    if (kind !== 'all' && tag?.toLowerCase() !== kind) return false;
    if (!q) return true;
    const g = guideFor(ex);
    return ex.name.toLowerCase().includes(q) || !!g?.primary.some((m) => m.toLowerCase().includes(q)) || (!!tag && tag.toLowerCase().includes(q));
  });

  return (
    <div className="stack">
      <input
        className="text-input"
        type="search"
        placeholder="Search by name or muscle"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search exercises"
      />
      <div className="segmented" role="tablist" aria-label="Exercise type">
        <button role="tab" aria-selected={kind === 'all'} className={kind === 'all' ? 'seg active' : 'seg'} onClick={() => setKind('all')}>
          All
        </button>
        <button role="tab" aria-selected={kind === 'isometric'} className={kind === 'isometric' ? 'seg active' : 'seg'} onClick={() => setKind('isometric')}>
          Isometric
        </button>
        <button role="tab" aria-selected={kind === 'stretch'} className={kind === 'stretch' ? 'seg active' : 'seg'} onClick={() => setKind('stretch')}>
          Stretch
        </button>
      </div>

      <section className="card">
        <p className="muted small">
          {kind === 'isometric'
            ? 'Static holds: log the time held in seconds where you would log reps.'
            : kind === 'stretch'
              ? 'Stretches: log the time held in seconds where you would log reps (per side for one-sided stretches).'
              : 'Tap an exercise for how to do it and the muscles it works.'}
        </p>
        <ul className="plain-list">
          {shown.map((ex) => {
            const g = guideFor(ex);
            return (
              <li key={ex.id} className="list-row">
                <button
                  className="row-main ex-row"
                  onClick={() => {
                    setViewing(ex.id);
                    window.scrollTo(0, 0);
                  }}
                >
                  <span>
                    <strong>{ex.name}</strong>
                    <Tag exercise={ex} />
                    {g && <div className="muted small">{g.primary.join(', ')}</div>}
                  </span>
                  <span className="muted" aria-hidden>›</span>
                </button>
              </li>
            );
          })}
        </ul>
        {exercises.length === 0 && <p className="muted">No exercises. Add one below.</p>}
        {exercises.length > 0 && shown.length === 0 && (
          <p className="muted">{kind !== 'all' && !q ? `No ${kind === 'stretch' ? 'stretches' : 'isometric exercises'} yet.` : 'No exercises match.'}</p>
        )}
      </section>

      <form className="card stack" onSubmit={add}>
        <label className="field">
          <span className="label">Add an exercise</span>
          <div className="row">
            <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Incline Dumbbell Press" />
            <button className="primary shrink" type="submit" disabled={!name.trim()}>
              Add
            </button>
          </div>
        </label>
        {error && <div className="error" role="alert">{error}</div>}
      </form>
    </div>
  );
}

/**
 * One exercise's guide, photos, muscles and max sets. `browseOnly` hides Rename and Delete
 * (used when it is opened from the workout builder or from an exercise being logged).
 */
export function ExerciseDetail({
  exercise,
  onBack,
  backLabel = '‹ All exercises',
  browseOnly = false,
}: {
  exercise: Exercise;
  onBack: () => void;
  backLabel?: string;
  browseOnly?: boolean;
}) {
  const guide = guideFor(exercise);
  const photos = photosFor(exercise);
  const tag = exerciseTag(exercise);
  const iso = isTimed(exercise);
  const [renaming, setRenaming] = useState(false);
  const today = localDate();
  const stats = useLiveQuery(async () => {
    const entries = await listEntries(exercise.id);
    if (entries.length === 0) return { last: undefined, best: undefined, count: 0 };
    // Best: heaviest weight (in kg terms), then most reps at it.
    const kg = (e: (typeof entries)[number]) => (e.unit === 'lb' ? e.weight / 2.20462 : e.weight);
    const best = entries.reduce((b, e) => (kg(e) > kg(b) || (kg(e) === kg(b) && e.reps > b.reps) ? e : b));
    return { last: entries[0], best, count: entries.length };
  }, [exercise.id]);

  async function remove() {
    const n = await countEntries(exercise.id);
    const msg = n
      ? `Delete "${exercise.name}" and its ${n} logged ${n === 1 ? 'entry' : 'entries'}? This can't be undone.`
      : `Delete "${exercise.name}"?`;
    if (confirm(msg)) {
      await deleteExercise(exercise.id);
      onBack();
    }
  }

  return (
    <div className="stack">
      <button className="link back-link" onClick={onBack}>
        {backLabel}
      </button>

      <section className="card stack">
        {renaming ? (
          <RenameForm exercise={exercise} onDone={() => setRenaming(false)} />
        ) : (
          <h2 className="ex-title">{exercise.name}</h2>
        )}
        {tag && (
          <p className="small">
            <Tag exercise={exercise} />{' '}
            {tag === 'Stretch'
              ? 'A stretch. Log the time held in seconds where you would log reps (0 kg unless you add load).'
              : 'A static hold. Log the time held in seconds where you would log reps.'}
          </p>
        )}
        {photos && (
          <figure className="ex-photos">
            <div className="ex-photo-pair">
              {photos.map((src, i) => (
                <img key={src} src={src} alt={`${exercise.name}: ${i === 0 ? 'start' : 'finish'} position`} loading="lazy" />
              ))}
            </div>
            <figcaption className="muted small">Start and finish. Photos: Free Exercise DB (public domain).</figcaption>
          </figure>
        )}
        <VideoPlayer exercise={exercise} editable={!browseOnly} />
        {guide ? (
          <>
            <p>{guide.summary}</p>
            <div>
              <div className="card-kicker">Muscles worked</div>
              <MuscleDiagram guide={guide} />
              <div className="chips">
                {guide.primary.map((m) => (
                  <span key={m} className="chip primary-chip">{m}</span>
                ))}
                {guide.secondary.map((m) => (
                  <span key={m} className="chip secondary-chip">{m}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="card-kicker">Equipment</div>
              <p className="small">{guide.equipment}</p>
            </div>
          </>
        ) : (
          <p className="muted small">
            This is an exercise you added, so there's no built-in guide for it.
          </p>
        )}
      </section>

      {guide && (
        <section className="card stack">
          <div className="card-kicker">How to do it</div>
          <ol className="guide-steps">
            {guide.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          {guide.tips.length > 0 && (
            <>
              <div className="card-kicker">Tips</div>
              <ul className="guide-tips">
                {guide.tips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <section className="card stack">
        <div className="card-kicker">Your max sets</div>
        {!stats ? (
          <p className="muted small">Loading…</p>
        ) : stats.count === 0 ? (
          <p className="muted small">Not logged yet.</p>
        ) : (
          <ul className="plain-list">
            <li className="list-row">
              <span>Last · {relativeDay(stats.last!.date, today)}</span>
              <strong>{formatMaxSet(stats.last!, iso)}</strong>
            </li>
            <li className="list-row">
              <span>Best · {relativeDay(stats.best!.date, today)}</span>
              <strong>{formatMaxSet(stats.best!, iso)}</strong>
            </li>
          </ul>
        )}
      </section>

      {browseOnly ? (
        <button className="primary full" onClick={onBack}>
          {backLabel.replace(/^‹ /, '')}
        </button>
      ) : (
      <div className="row">
        <button className="secondary" onClick={() => setRenaming(true)} disabled={renaming}>
          Rename
        </button>
        <button className="danger" onClick={remove}>
          Delete
        </button>
      </div>
      )}
    </div>
  );
}

/**
 * The exercise's how-to video, played in the page: a thumbnail with a play button that swaps in
 * YouTube's privacy-enhanced player on tap (nothing loads from YouTube's player until then). Uses
 * the person's own link if they set one, else the built-in video; a link that isn't YouTube opens
 * in a new tab, and an exercise with no video gets a YouTube search. "Open in YouTube" is always
 * there for videos whose owner blocks playing them in other apps. `editable` adds the option to
 * paste or remove your own link.
 */
function VideoPlayer({ exercise, editable }: { exercise: Exercise; editable: boolean }) {
  const link = videoFor(exercise);
  const id = link.kind === 'search' ? undefined : link.youtubeId;
  const [playing, setPlaying] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const note =
    link.kind === 'built-in'
      ? [link.video.seconds && formatLength(link.video.seconds), link.video.channel].filter(Boolean).join(' · ')
      : link.kind === 'own'
        ? 'Your video link'
        : 'Searches YouTube';
  const external = (
    <a href={link.url} target="_blank" rel="noopener noreferrer">
      {link.kind === 'search' ? 'Search' : 'Open'} in YouTube ↗
    </a>
  );

  return (
    <div className="video-box">
      {id ? (
        <div className="video-frame">
          {playing === id ? (
            <iframe
              src={embedUrl(id)}
              title={`${exercise.name}: how-to video`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button className="video-poster" onClick={() => setPlaying(id)} aria-label={`Play how-to video for ${exercise.name}`}>
              <img
                src={thumbnailUrl(id)}
                alt=""
                loading="lazy"
                onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
              />
              <span className="video-play" aria-hidden>
                <svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
              </span>
              <span className="video-label">Watch how to do it</span>
            </button>
          )}
        </div>
      ) : (
        <a className="primary full video-button" href={link.url} target="_blank" rel="noopener noreferrer">
          <span aria-hidden>▶</span> {link.kind === 'search' ? 'Find a how-to video' : 'Watch how to do it'}
        </a>
      )}
      <div className="video-meta muted small">
        <span>
          {note}
          {id && <> · {external}</>}
        </span>
        {editable && !editing && (
          <button className="link small" onClick={() => setEditing(true)}>
            {link.kind === 'own' ? 'Change link' : 'Use my own video'}
          </button>
        )}
      </div>
      {editing && <VideoLinkForm exercise={exercise} onDone={() => setEditing(false)} />}
    </div>
  );
}

function VideoLinkForm({ exercise, onDone }: { exercise: Exercise; onDone: () => void }) {
  const [url, setUrl] = useState(exercise.videoUrl ?? '');
  const [error, setError] = useState<string | null>(null);

  async function save(value: string) {
    try {
      await setExerciseVideo(exercise.id, value);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        void save(url);
      }}
    >
      <label className="field">
        <span className="label">Video link</span>
        <input
          className="text-input"
          type="text"
          inputMode="url"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Paste a YouTube link"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          autoFocus
        />
      </label>
      <div className="row">
        <button className="secondary" type="button" onClick={onDone}>Cancel</button>
        <button className="primary" type="submit" disabled={!url.trim()}>Save</button>
      </div>
      {exercise.videoUrl && (
        <button className="link small" type="button" onClick={() => void save('')}>
          Remove my link{guideFor(exercise) ? ' and use the built-in video' : ''}
        </button>
      )}
      {error && <div className="error" role="alert">{error}</div>}
    </form>
  );
}

function RenameForm({ exercise, onDone }: { exercise: Exercise; onDone: () => void }) {
  const [name, setName] = useState(exercise.name);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      await renameExercise(exercise.id, name);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="stack" onSubmit={save}>
      <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} autoFocus aria-label="Exercise name" />
      <div className="row">
        <button className="secondary" type="button" onClick={onDone}>Cancel</button>
        <button className="primary" type="submit">Save</button>
      </div>
      {error && <div className="error" role="alert">{error}</div>}
    </form>
  );
}
