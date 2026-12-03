// The Workouts heading's stopwatch. Its state is a start time plus the time already
// banked, so it keeps counting while the phone is locked, the app is closed or another
// tab is open; it is saved per device in localStorage. Not synced.

export interface Stopwatch {
  /** Time banked from earlier runs, in ms. */
  elapsedMs: number;
  /** When the current run started (Date.now()), or null when stopped. */
  startedAt: number | null;
}

export const STOPPED: Stopwatch = { elapsedMs: 0, startedAt: null };

export const isRunning = (s: Stopwatch) => s.startedAt !== null;

export function elapsed(s: Stopwatch, now: number): number {
  return s.elapsedMs + (s.startedAt === null ? 0 : Math.max(0, now - s.startedAt));
}

export function start(s: Stopwatch, now: number): Stopwatch {
  return s.startedAt === null ? { ...s, startedAt: now } : s;
}

export function stop(s: Stopwatch, now: number): Stopwatch {
  return s.startedAt === null ? s : { elapsedMs: elapsed(s, now), startedAt: null };
}

/** Whole minutes and seconds, e.g. 0:00, 4:07, 75:30. */
export function formatElapsed(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function parseStopwatch(raw: string | null): Stopwatch {
  if (!raw) return STOPPED;
  try {
    const v = JSON.parse(raw) as Partial<Stopwatch>;
    const elapsedMs = typeof v.elapsedMs === 'number' && v.elapsedMs >= 0 ? v.elapsedMs : 0;
    const startedAt = typeof v.startedAt === 'number' ? v.startedAt : null;
    return { elapsedMs, startedAt };
  } catch {
    return STOPPED;
  }
}
