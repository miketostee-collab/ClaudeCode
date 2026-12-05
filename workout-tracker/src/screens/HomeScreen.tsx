import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { listAllEntries, localDate, type Entry, type Exercise, type Unit } from '../db';
import { computeInsights, type Insights, type WeekBar } from '../insights';
import { shortDay } from '../chartData';
import { fmtNum, relativeDay } from '../prefs';
import HistoryChart from './HistoryChart';
import { photoForDay, photoUrl } from '../homePhoto';
import { muscleTrends } from '../muscleTrend';
import { MuscleTrendMap } from './MuscleDiagram';

interface Props {
  exercises: Exercise[];
  unit: Unit;
  /** Opens the Workout tab. */
  onStartWorkout: () => void;
}

/** The Home tab: insights worked out on the phone from everything logged. */
export default function HomeScreen({ exercises, unit, onStartWorkout }: Props) {
  const entries = useLiveQuery(() => listAllEntries(), []);
  const today = localDate();
  const insights = useMemo(() => (entries ? computeInsights(entries, exercises, unit, today) : undefined), [entries, exercises, unit, today]);
  if (!entries || !insights) return <p className="muted">Loading…</p>;

  if (insights.empty) {
    return (
      <div className="stack">
        <DailyPhoto today={today} />
        <section className="card hero-card">
          <div className="card-kicker">Welcome</div>
          <p className="hero-text">{insights.messages[0]}</p>
          <p className="muted small">{insights.messages[1]}</p>
        </section>
        <section className="card stack">
          <div className="card-kicker">What you'll see here</div>
          <ul className="home-list">
            <li><strong>Key insights</strong>: sessions this week, week streak and new personal bests.</li>
            <li><strong>Progress</strong>: how your lifts have moved, with a chart per exercise.</li>
            <li><strong>Next week's focus</strong>: the muscle groups you've trained least lately.</li>
          </ul>
          <button className="primary" onClick={onStartWorkout}>Start your first workout</button>
        </section>
      </div>
    );
  }

  return (
    <div className="stack">
      <DailyPhoto today={today} />
      <Motivation messages={insights.messages} />
      <KeyStats insights={insights} today={today} />
      <MuscleProgress entries={entries} exercises={exercises} today={today} />
      <Progress insights={insights} exercises={exercises} unit={unit} />
      <NextWeek insights={insights} onStartWorkout={onStartWorkout} />
    </div>
  );
}

/** A fitness photo that changes every day (src/homePhoto.ts). */
function DailyPhoto({ today }: { today: string }) {
  const photo = photoForDay(today);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className="home-photo">
      <img src={photoUrl(photo)} alt={photo.alt} onError={() => setFailed(true)} />
      <span className="home-photo-tag">Photo of the day</span>
    </figure>
  );
}

function Motivation({ messages }: { messages: string[] }) {
  const [main, ...rest] = messages;
  return (
    <section className="card hero-card" aria-label="Motivation">
      <p className="hero-text">{main}</p>
      {rest.map((m) => (
        <p key={m} className="muted small">{m}</p>
      ))}
    </section>
  );
}

function KeyStats({ insights: i, today }: { insights: Insights; today: string }) {
  return (
    <section className="stack" aria-label="Key insights">
      <div className="stat-grid">
        <Stat value={i.daysThisWeek} label={i.daysThisWeek === 1 ? 'session this week' : 'sessions this week'} />
        <Stat value={i.weekStreak} label={i.weekStreak === 1 ? 'week streak' : 'weeks in a row'} />
        <Stat value={i.daysLast30} label="days in last 30" />
        <Stat value={i.records.length} label={i.records.length === 1 ? 'new best (2 wks)' : 'new bests (2 wks)'} />
      </div>
      <p className="muted small center-text">
        Last workout: {i.lastTrained ? relativeDay(i.lastTrained, today) : 'none'} · {i.totalDays} training {i.totalDays === 1 ? 'day' : 'days'} logged
      </p>
      {i.records.length > 0 && (
        <section className="card">
          <div className="card-kicker">New personal bests</div>
          <ul className="plain-list">
            {i.records.slice(0, 5).map((r) => (
              <li key={r.exerciseId + r.date} className="list-row">
                <div>
                  <strong>{r.name}</strong>
                  <div className="muted small">{relativeDay(r.date, today)}</div>
                </div>
                <div className="pb-value">
                  <strong>{r.kind === 'weight' ? `${fmtNum(r.weight)} ${r.unit} × ${r.reps}` : `${r.reps} reps`}</strong>
                  <div className="muted small">{r.kind === 'weight' ? `beat est. 1RM ${fmtNum(r.previous)}` : `beat ${r.previous} reps`}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

/** Body diagram coloured by each muscle's 2-week trend (src/muscleTrend.ts). */
function MuscleProgress({ entries, exercises, today }: { entries: Entry[]; exercises: Exercise[]; today: string }) {
  const trends = useMemo(() => muscleTrends(entries, exercises, today), [entries, exercises, today]);
  return (
    <section className="card stack" aria-label="Muscle progress">
      <div className="card-kicker">Muscle progress (2 weeks)</div>
      <MuscleTrendMap trends={trends} />
      <p className="muted small">
        Your heaviest weight on the latest day against the first day of the last 2 weeks (or the time before, if you did it
        once), for the exercises that mainly work each muscle. If they disagree, the lowest result shows. Holds and
        bodyweight exercises use seconds or reps; stretches aren't counted.
      </p>
    </section>
  );
}

function Progress({ insights: i, exercises, unit }: { insights: Insights; exercises: Exercise[]; unit: Unit }) {
  const logged = exercises.filter((e) => i.progress.some((p) => p.exerciseId === e.id) || e.id === i.topExerciseId);
  const [chosen, setChosen] = useState<string | null>(null);
  const exId = chosen && logged.some((e) => e.id === chosen) ? chosen : i.topExerciseId;
  const entries = useLiveQuery(() => listAllEntries().then((all) => all.filter((e) => e.exerciseId === exId)), [exId]);

  return (
    <section className="card stack" aria-label="Progress">
      <div className="card-kicker">Your progress</div>
      {i.progress.length === 0 ? (
        <p className="muted small">Log the same exercise on two different days to see how it's moving.</p>
      ) : (
        <ul className="plain-list">
          {i.progress.slice(0, 5).map((p) => (
            <li key={p.exerciseId} className="list-row">
              <button className="row-main" onClick={() => setChosen(p.exerciseId)}>
                <strong>{p.name}</strong>
                <div className="muted small">
                  {p.kind === 'weight' ? `Est. 1RM ${fmtNum(p.from)} → ${fmtNum(p.to)} ${unit}` : `${p.from} → ${p.to} reps`} · {p.sessions} days
                </div>
              </button>
              <span className={p.pct > 0 ? 'trend up' : p.pct < 0 ? 'trend down' : 'trend'}>
                {p.pct > 0 ? '▲' : p.pct < 0 ? '▼' : '■'} {Math.abs(p.pct)}%
              </span>
            </li>
          ))}
        </ul>
      )}
      {logged.length > 0 && exId && (
        <>
          <label className="field">
            <span className="label">Chart</span>
            <select className="select" value={exId} onChange={(e) => setChosen(e.target.value)}>
              {logged.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </label>
          {entries && entries.length > 0 && <HistoryChart entries={entries} unit={unit} embedded />}
        </>
      )}
      <WeeklyBars weeks={i.weekly} />
      <p className="muted small">Est. 1RM is the weight you could likely lift once, worked out from your best weight × reps, so different rep counts compare fairly. Changes are over the last 90 days.</p>
    </section>
  );
}

/** Training days per week for the last 8 weeks. */
function WeeklyBars({ weeks }: { weeks: WeekBar[] }) {
  const max = Math.max(3, ...weeks.map((w) => w.days));
  const H = 84;
  return (
    <div>
      <div className="label">Sessions per week (by week starting)</div>
      <div className="week-bars" role="img" aria-label={`Sessions per week: ${weeks.map((w) => w.days).join(', ')}`}>
        {weeks.map((w, idx) => (
          <div key={w.week} className={idx === weeks.length - 1 ? 'week-col current' : 'week-col'}>
            <span className="week-n">{w.days || ''}</span>
            <div className="week-bar" style={{ height: w.days ? Math.max(4, (w.days / max) * H) : 2 }} />
            <span className="week-label">{idx === weeks.length - 1 ? 'Now' : shortDay(w.week)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NextWeek({ insights: i, onStartWorkout }: { insights: Insights; onStartWorkout: () => void }) {
  return (
    <section className="card stack" aria-label="Focus for next week">
      <div className="card-kicker">Focus for the next week</div>
      <p>
        <strong>Aim for {i.target.sessions} sessions.</strong>{' '}
        <span className="muted">You've averaged {fmtNum(i.target.average)} a week over the last 4 weeks.</span>
      </p>
      {i.suggestions.map((s) => (
        <div key={s.area} className="focus-tip">
          <div className="focus-tip-head">
            <strong>{s.area}</strong>
            <span className="muted small">{s.reason}</span>
          </div>
          {s.exercises.length > 0 && (
            <div className="chips">
              {s.exercises.map((e) => (
                <span key={e.id} className="chip">{e.name}</span>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="focus-summary">
        {i.focus.map((f) => (
          <span key={f.area} className={f.days14 >= 2 ? 'focus-pill good' : f.days14 === 1 ? 'focus-pill ok' : 'focus-pill low'}>
            {f.area} <b>{f.days14}</b>
          </span>
        ))}
      </div>
      <p className="muted small">Days each area was trained in the last 2 weeks. Pick focus areas when you build a workout.</p>
      <button className="primary" onClick={onStartWorkout}>Plan a workout</button>
    </section>
  );
}
