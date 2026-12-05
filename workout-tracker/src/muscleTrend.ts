import type { Entry, Exercise } from './db';
import { guideFor } from './exerciseGuide';
import { focusAreasFor, isStretch, type FocusArea } from './focusArea';
import { addDays, daysBetween } from './insights';
import { muscleRegions, type MuscleRegion } from './muscleMap';
import { convertWeight } from './prefs';

// The Home tab's muscle progress map: each body-diagram region coloured by how the exercises
// that work it as a primary muscle moved over the last 2 weeks. Worked out on the phone from the
// logged entries; not stored or synced.

export type Trend = 'up' | 'same' | 'down';

/** Days in the window, counting today. */
export const TREND_DAYS = 14;

/** Least positive first: when exercises disagree, the earlier one wins. */
const ORDER: Trend[] = ['down', 'same', 'up'];

/** The less positive of two trends. */
export function worseTrend(a: Trend | undefined, b: Trend): Trend {
  return a === undefined || ORDER.indexOf(b) < ORDER.indexOf(a) ? b : a;
}

/** Regions for a custom exercise with no guide, from its focus area (name keywords). */
const AREA_REGIONS: Record<FocusArea, MuscleRegion[]> = {
  Legs: ['quads', 'hamstrings', 'glutes'],
  Chest: ['chest'],
  Shoulders: ['frontDelts', 'sideDelts'],
  Biceps: ['biceps'],
  Triceps: ['triceps'],
  Back: ['lats', 'upperBack'],
};

/** The regions an exercise works as a primary muscle. */
export function primaryRegions(exercise: Pick<Exercise, 'id' | 'name'>): MuscleRegion[] {
  const guide = guideFor(exercise);
  if (guide) return [...new Set(guide.primary.flatMap(muscleRegions))];
  return [...new Set(focusAreasFor(exercise).flatMap((a) => AREA_REGIONS[a]))];
}

interface DayBest {
  /** Heaviest weight that day, in kg. */
  kg: number;
  /** Most reps (or seconds held) that day. */
  reps: number;
}

function bestPerDay(list: Entry[]): Map<string, DayBest> {
  const out = new Map<string, DayBest>();
  for (const e of list) {
    const kg = convertWeight(e.weight, e.unit, 'kg');
    const b = out.get(e.date);
    out.set(e.date, b ? { kg: Math.max(b.kg, kg), reps: Math.max(b.reps, e.reps) } : { kg, reps: e.reps });
  }
  return out;
}

/**
 * How one exercise moved: the heaviest weight on its latest day in the window against its first
 * day in the window, or, if it was only done once in the window, against the last time before it.
 * Bodyweight exercises (no weight on either day) and holds compare reps / seconds instead.
 * Done once ever: 'same'.
 */
export function exerciseTrend(list: Entry[], today: string): Trend | undefined {
  const days = bestPerDay(list);
  const dates = [...days.keys()].filter((d) => d <= today).sort();
  const from = addDays(today, -(TREND_DAYS - 1));
  const inWindow = dates.filter((d) => d >= from);
  if (inWindow.length === 0) return undefined;
  const last = days.get(inWindow[inWindow.length - 1])!;
  const baseDate = inWindow.length >= 2 ? inWindow[0] : dates.filter((d) => d < from).pop();
  if (!baseDate) return 'same';
  const first = days.get(baseDate)!;
  const weighted = first.kg > 0 || last.kg > 0;
  const a = weighted ? first.kg : first.reps;
  const b = weighted ? last.kg : last.reps;
  return b > a ? 'up' : b < a ? 'down' : 'same';
}

/**
 * Each region trained in the last 2 weeks, with the least positive trend of the exercises that
 * work it as a primary muscle. Regions missing from the map weren't trained (grey). Stretches
 * are left out: holding a stretch longer isn't a strength gain.
 */
export function muscleTrends(entries: Entry[], exercises: Exercise[], today: string): Map<MuscleRegion, Trend> {
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const perExercise = new Map<string, Entry[]>();
  for (const e of entries) {
    if (!byId.has(e.exerciseId) || daysBetween(e.date, today) < 0) continue;
    const list = perExercise.get(e.exerciseId) ?? [];
    list.push(e);
    perExercise.set(e.exerciseId, list);
  }
  const out = new Map<MuscleRegion, Trend>();
  for (const [id, list] of perExercise) {
    const exercise = byId.get(id)!;
    if (isStretch(exercise)) continue;
    const trend = exerciseTrend(list, today);
    if (!trend) continue;
    for (const r of primaryRegions(exercise)) out.set(r, worseTrend(out.get(r), trend));
  }
  return out;
}
