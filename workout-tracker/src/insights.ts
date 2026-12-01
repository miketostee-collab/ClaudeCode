import type { Entry, Exercise, Unit } from './db';
import { FOCUS_AREAS, focusAreasFor, type FocusArea } from './focusArea';
import { guideFor } from './exerciseGuide';
import { convertWeight, fmtNum } from './prefs';

// Everything on the Home screen is worked out here from the logged entries, on the phone.
// Pure functions of (entries, exercises, unit, today) so they're easy to test. Not stored or synced.

/** Days between two YYYY-MM-DD dates (b - a). */
export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

/** The date `n` days after `date` (negative for before). */
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

/** The Monday of the week holding `date`. */
export function weekStart(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(date, -((dow + 6) % 7));
}

/**
 * Estimated one-rep max (Epley), so a heavier single and a lighter set of 8 compare fairly.
 * Bodyweight sets (weight 0) score 0; those are compared by reps instead.
 */
export function estimatedMax(weight: number, reps: number): number {
  if (weight <= 0) return 0;
  return reps <= 1 ? weight : weight * (1 + reps / 30);
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export interface WeekBar {
  /** Monday of the week. */
  week: string;
  /** Distinct days trained that week. */
  days: number;
  /** Sum of weight × reps over the week's max sets, in the display unit. */
  volume: number;
}

export interface PersonalBest {
  exerciseId: string;
  name: string;
  date: string;
  weight: number;
  reps: number;
  unit: Unit;
  /** What it beat: est. 1RM in the display unit, or reps for bodyweight sets. */
  previous: number;
  kind: 'weight' | 'reps';
}

export interface ProgressRow {
  exerciseId: string;
  name: string;
  /** Est. 1RM (display unit), or reps for bodyweight exercises. */
  from: number;
  to: number;
  fromDate: string;
  toDate: string;
  pct: number;
  kind: 'weight' | 'reps';
  sessions: number;
}

export interface FocusStat {
  area: FocusArea;
  /** Distinct days in the last 14 that trained this area. */
  days14: number;
  lastDate?: string;
}

export interface FocusSuggestion {
  area: FocusArea;
  reason: string;
  exercises: { id: string; name: string }[];
}

export interface Insights {
  empty: boolean;
  totalDays: number;
  totalEntries: number;
  daysThisWeek: number;
  daysLast30: number;
  /** Weeks in a row with at least one session, counting this week if trained, else up to last week. */
  weekStreak: number;
  lastTrained?: string;
  daysSinceLast?: number;
  /** The last 8 weeks, oldest first. */
  weekly: WeekBar[];
  /** New bests in the last 14 days (each exercise's latest), newest first. */
  records: PersonalBest[];
  /** Exercises with 2+ days in the last 90, biggest gain first. */
  progress: ProgressRow[];
  focus: FocusStat[];
  suggestions: FocusSuggestion[];
  /** Sessions to aim for next week, and the last 4 weeks' average. */
  target: { sessions: number; average: number };
  /** The exercise logged on the most days in the last 90 (for the progress chart). */
  topExerciseId?: string;
  messages: string[];
}

const QUOTES = [
  'Strength is built one session at a time.',
  'Show up, log it, beat it next time.',
  'Small jumps add up. Five kilos a month is sixty a year.',
  'The best workout is the one you actually do.',
  'Progress, not perfection.',
  'Consistency beats intensity. Keep stacking weeks.',
  'Rest days count too. Recovery is where you get stronger.',
];

export function computeInsights(entries: Entry[], exercises: Exercise[], unit: Unit, today: string): Insights {
  const byId = new Map(exercises.map((e) => [e.id, e]));
  // Ignore entries whose exercise was deleted, and anything dated after today.
  const valid = entries.filter((e) => byId.has(e.exerciseId) && e.date <= today);
  const days = [...new Set(valid.map((e) => e.date))].sort();
  const thisWeek = weekStart(today);

  const daysThisWeek = days.filter((d) => d >= thisWeek).length;
  const daysLast30 = days.filter((d) => daysBetween(d, today) < 30).length;
  const lastTrained = days[days.length - 1];

  // Week streak.
  const weeksTrained = new Set(days.map(weekStart));
  let weekStreak = 0;
  let w = weeksTrained.has(thisWeek) ? thisWeek : addDays(thisWeek, -7);
  while (weeksTrained.has(w)) {
    weekStreak++;
    w = addDays(w, -7);
  }

  // Last 8 weeks.
  const weekly: WeekBar[] = [];
  for (let i = 7; i >= 0; i--) weekly.push({ week: addDays(thisWeek, -7 * i), days: 0, volume: 0 });
  const weekIndex = new Map(weekly.map((b, i) => [b.week, i]));
  for (const d of days) {
    const i = weekIndex.get(weekStart(d));
    if (i != null) weekly[i].days++;
  }
  for (const e of valid) {
    const i = weekIndex.get(weekStart(e.date));
    if (i != null) weekly[i].volume += convertWeight(e.weight, e.unit, unit) * e.reps;
  }
  for (const b of weekly) b.volume = Math.round(b.volume);

  // Per exercise, oldest first.
  const perExercise = new Map<string, Entry[]>();
  for (const e of [...valid].sort((a, b) => a.timestamp - b.timestamp)) {
    const list = perExercise.get(e.exerciseId) ?? [];
    list.push(e);
    perExercise.set(e.exerciseId, list);
  }

  const records: PersonalBest[] = [];
  const progress: ProgressRow[] = [];
  let topExerciseId: string | undefined;
  let topDays = 0;
  for (const [id, list] of perExercise) {
    const name = byId.get(id)!.name;
    // Personal bests: an entry in the last 14 days that beats every earlier one.
    let bestMax = 0;
    let bestReps = 0;
    let anyWeighted = false;
    list.forEach((e, i) => {
      const max = estimatedMax(convertWeight(e.weight, e.unit, unit), e.reps);
      const recent = daysBetween(e.date, today) < 14;
      if (i > 0 && recent) {
        if (max > 0 && max > bestMax && bestMax > 0) {
          records.push({ exerciseId: id, name, date: e.date, weight: e.weight, reps: e.reps, unit: e.unit, previous: round1(bestMax), kind: 'weight' });
        } else if (e.weight <= 0 && !anyWeighted && e.reps > bestReps && bestReps > 0) {
          records.push({ exerciseId: id, name, date: e.date, weight: e.weight, reps: e.reps, unit: e.unit, previous: bestReps, kind: 'reps' });
        }
      }
      bestMax = Math.max(bestMax, max);
      bestReps = Math.max(bestReps, e.reps);
      if (e.weight > 0) anyWeighted = true;
    });

    // Progress over the last 90 days: best on the first day vs best on the latest day.
    const window = list.filter((e) => daysBetween(e.date, today) < 90);
    const dayBest = new Map<string, { max: number; reps: number }>();
    for (const e of window) {
      const max = estimatedMax(convertWeight(e.weight, e.unit, unit), e.reps);
      const b = dayBest.get(e.date);
      if (!b || max > b.max || (max === b.max && e.reps > b.reps)) dayBest.set(e.date, { max, reps: e.reps });
    }
    const dates = [...dayBest.keys()].sort();
    if (dates.length > topDays) {
      topDays = dates.length;
      topExerciseId = id;
    }
    if (dates.length >= 2) {
      const first = dayBest.get(dates[0])!;
      const last = dayBest.get(dates[dates.length - 1])!;
      const kind = first.max > 0 && last.max > 0 ? 'weight' : 'reps';
      const from = kind === 'weight' ? first.max : first.reps;
      const to = kind === 'weight' ? last.max : last.reps;
      if (from > 0) {
        progress.push({
          exerciseId: id,
          name,
          from: round1(from),
          to: round1(to),
          fromDate: dates[0],
          toDate: dates[dates.length - 1],
          pct: Math.round(((to - from) / from) * 100),
          kind,
          sessions: dates.length,
        });
      }
    }
  }
  // Keep only each exercise's latest best, newest first.
  records.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const seen = new Set<string>();
  const latestRecords = records.filter((r) => !seen.has(r.exerciseId) && seen.add(r.exerciseId));
  progress.sort((a, b) => b.pct - a.pct || b.sessions - a.sessions);

  // Focus areas over the last 14 days.
  const areaDays = new Map<FocusArea, Set<string>>(FOCUS_AREAS.map((a) => [a, new Set()]));
  const areaLast = new Map<FocusArea, string>();
  const areaCounts = new Map<FocusArea, Map<string, number>>(FOCUS_AREAS.map((a) => [a, new Map()]));
  for (const e of valid) {
    for (const a of focusAreasFor(byId.get(e.exerciseId)!)) {
      if (daysBetween(e.date, today) < 14) areaDays.get(a)!.add(e.date);
      if (!areaLast.has(a) || areaLast.get(a)! < e.date) areaLast.set(a, e.date);
      const c = areaCounts.get(a)!;
      c.set(e.exerciseId, (c.get(e.exerciseId) ?? 0) + 1);
    }
  }
  const focus: FocusStat[] = FOCUS_AREAS.map((area) => ({ area, days14: areaDays.get(area)!.size, lastDate: areaLast.get(area) }));

  // Suggest the least-trained areas: never trained or not in 2 weeks first, then once in 2 weeks.
  const ranked = [...focus].sort(
    (a, b) => a.days14 - b.days14 || (a.lastDate ?? '').localeCompare(b.lastDate ?? '') || FOCUS_AREAS.indexOf(a.area) - FOCUS_AREAS.indexOf(b.area),
  );
  const behind = ranked.filter((f) => f.days14 <= 1);
  const picks = valid.length === 0 ? [] : (behind.length ? behind : ranked).slice(0, behind.length ? 3 : 1);
  const suggestions: FocusSuggestion[] = picks.map((f) => {
    let reason: string;
    if (!f.lastDate) reason = "You haven't logged any yet.";
    else if (f.days14 === 0) reason = `Last trained ${daysBetween(f.lastDate, today)} days ago.`;
    else if (f.days14 === 1) reason = 'Only once in the last 2 weeks.';
    else reason = `Your least-trained area lately (${f.days14} days in 2 weeks).`;
    // Exercises you already do for this area first (most logged), then built-in ones with a guide.
    const counts = areaCounts.get(f.area)!;
    const familiar = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => byId.get(id)!);
    const others = exercises.filter((e) => !counts.has(e.id) && guideFor(e) && focusAreasFor(e)[0] === f.area);
    const list = [...familiar, ...others].slice(0, 3).map((e) => ({ id: e.id, name: e.name }));
    return { area: f.area, reason, exercises: list };
  });

  // Sessions to aim for next week: a little more than the recent average, between 2 and 5.
  const last4 = weekly.slice(-5, -1); // the 4 full weeks before this one
  const average = round1(last4.reduce((s, b) => s + b.days, 0) / 4);
  const sessions = Math.min(5, Math.max(2, Math.round(average) + (average < 3 ? 1 : 0)));

  const insights: Insights = {
    empty: valid.length === 0,
    totalDays: days.length,
    totalEntries: valid.length,
    daysThisWeek,
    daysLast30,
    weekStreak,
    lastTrained,
    daysSinceLast: lastTrained ? daysBetween(lastTrained, today) : undefined,
    weekly,
    records: latestRecords,
    progress,
    focus,
    suggestions,
    target: { sessions, average },
    topExerciseId,
    messages: [],
  };
  insights.messages = motivation(insights, today, unit);
  return insights;
}

/** Up to three short messages that fit where you are right now, ending with a rotating quote. */
export function motivation(i: Insights, today: string, unit: Unit): string[] {
  const quote = QUOTES[Math.abs(daysBetween('2026-01-01', today)) % QUOTES.length];
  if (i.empty) return ['Every strong lifter started with one logged set. Log your first workout and this page fills in with your progress.', quote];
  const out: string[] = [];
  const pb = i.records[0];
  if (pb) {
    const what = pb.kind === 'weight' ? `${fmtNum(pb.weight)} ${pb.unit} × ${pb.reps}` : `${pb.reps} reps`;
    out.push(`New personal best on ${pb.name}: ${what}. That's real progress.`);
  }
  if (i.daysSinceLast === 0) out.push('Workout logged today. Nice work, now recover well.');
  else if (i.daysSinceLast != null && i.daysSinceLast >= 7) out.push(`It's been ${i.daysSinceLast} days. One short session gets the momentum back.`);
  else if (i.weekStreak >= 2) out.push(`${i.weekStreak} weeks in a row. Consistency is what builds strength.`);
  const best = i.progress[0];
  if (best && best.pct > 0 && out.length < 2) {
    const amount = best.kind === 'weight' ? `${fmtNum(best.to - best.from)} ${unit}` : `${fmtNum(best.to - best.from)} reps`;
    out.push(`Your ${best.name} is up ${best.pct}% (${amount}) since you started tracking it.`);
  }
  out.push(quote);
  return out.slice(0, 3);
}
