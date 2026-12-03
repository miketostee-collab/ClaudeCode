import { useEffect, useState } from 'react';
import { STOPPED, elapsed, formatElapsed, isRunning, parseStopwatch, start, stop, type Stopwatch } from '../stopwatch';

const KEY = 'workoutTimer';

function load(): Stopwatch {
  try {
    return parseStopwatch(localStorage.getItem(KEY));
  } catch {
    return STOPPED;
  }
}

function save(s: Stopwatch) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore: the timer still works, it just won't survive a reload */
  }
}

/** Minutes:seconds stopwatch beside the Workouts heading, with Start/Stop and Reset. */
export default function WorkoutTimer() {
  const [sw, setSw] = useState<Stopwatch>(load);
  const [now, setNow] = useState(() => Date.now());
  const running = isRunning(sw);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [running]);

  const update = (next: Stopwatch) => {
    const t = Date.now();
    setNow(t);
    setSw(next);
    save(next);
  };

  const ms = elapsed(sw, now);
  const text = formatElapsed(ms);

  return (
    <div className="timer" role="group" aria-label="Workout timer">
      <span className={running ? 'timer-time running' : 'timer-time'} aria-live="off" aria-label={`Timer ${text}`}>
        {text}
      </span>
      <button
        type="button"
        className={running ? 'timer-btn stop' : 'timer-btn start'}
        aria-label={running ? 'Stop timer' : 'Start timer'}
        onClick={() => update(running ? stop(sw, Date.now()) : start(sw, Date.now()))}
      >
        {running ? (
          <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" rx="1.5" fill="currentColor" /></svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" fill="currentColor" /></svg>
        )}
      </button>
      <button
        type="button"
        className="timer-btn reset"
        aria-label="Reset timer"
        disabled={ms === 0 && !running}
        onClick={() => update(STOPPED)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M4.6 1.8v3.2h3.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
