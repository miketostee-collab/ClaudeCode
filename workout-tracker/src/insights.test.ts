import { describe, expect, it } from 'vitest';
import { defaultExerciseId, type Entry, type Exercise } from './db';
import { addDays, computeInsights, estimatedMax, weekStart } from './insights';

const ex = (name: string): Exercise => ({ id: defaultExerciseId(name) ?? name, name });
const BENCH = ex('Bench Press');
const SQUAT = ex('Squat');
const CURL = ex('Bicep Curl');
const PULLUP = ex('Pull-up');
const EXERCISES = [BENCH, SQUAT, CURL, PULLUP, ex('Overhead Press'), ex('Tricep Pushdown'), ex('Lat Pulldown')];

const TODAY = '2026-12-01'; // a Tuesday
let n = 0;
function entry(e: Exercise, daysAgo: number, weight: number, reps: number): Entry {
  const date = addDays(TODAY, -daysAgo);
  const [y, m, d] = date.split('-').map(Number);
  return { id: String(n++), exerciseId: e.id, date, timestamp: new Date(y, m - 1, d, 12).getTime(), unit: 'kg', weight, reps };
}

describe('date helpers', () => {
  it('finds the Monday of a week', () => {
    expect(weekStart('2026-12-01')).toBe('2026-11-30');
    expect(weekStart('2026-11-30')).toBe('2026-11-30');
    expect(weekStart('2026-12-06')).toBe('2026-11-30');
  });
  it('estimates a one-rep max', () => {
    expect(estimatedMax(100, 1)).toBe(100);
    expect(estimatedMax(90, 10)).toBe(120);
    expect(estimatedMax(0, 12)).toBe(0);
  });
});

describe('computeInsights', () => {
  it('handles an empty history', () => {
    const i = computeInsights([], EXERCISES, 'kg', TODAY);
    expect(i.empty).toBe(true);
    expect(i.suggestions).toEqual([]);
    expect(i.weekly).toHaveLength(8);
    expect(i.messages.length).toBeGreaterThan(0);
  });

  it('counts sessions, streaks and weekly bars', () => {
    const entries = [
      entry(BENCH, 0, 80, 5),
      entry(SQUAT, 0, 100, 5),
      entry(BENCH, 7, 75, 5),
      entry(BENCH, 14, 70, 5),
      entry(BENCH, 40, 60, 5),
    ];
    const i = computeInsights(entries, EXERCISES, 'kg', TODAY);
    expect(i.daysThisWeek).toBe(1);
    expect(i.weekStreak).toBe(3);
    expect(i.daysLast30).toBe(3);
    expect(i.totalDays).toBe(4);
    expect(i.daysSinceLast).toBe(0);
    expect(i.weekly[7]).toEqual({ week: '2026-11-30', days: 1, volume: 900 });
  });

  it('finds recent personal bests and progress', () => {
    const entries = [entry(BENCH, 30, 80, 5), entry(BENCH, 10, 85, 5), entry(BENCH, 3, 82.5, 5), entry(CURL, 20, 15, 10), entry(CURL, 2, 12.5, 10)];
    const i = computeInsights(entries, EXERCISES, 'kg', TODAY);
    expect(i.records.map((r) => [r.name, r.weight])).toEqual([['Bench Press', 85]]);
    const bench = i.progress.find((p) => p.name === 'Bench Press')!;
    expect(bench.from).toBeCloseTo(93.3, 1);
    expect(bench.to).toBeCloseTo(96.3, 1);
    expect(bench.pct).toBe(3);
    expect(i.progress[0].name).toBe('Bench Press');
    expect(i.progress[1]).toMatchObject({ name: 'Bicep Curl', pct: -17 });
    expect(i.topExerciseId).toBe(BENCH.id);
  });

  it('compares bodyweight exercises by reps', () => {
    const entries = [entry(PULLUP, 9, 0, 8), entry(PULLUP, 1, 0, 10)];
    const i = computeInsights(entries, EXERCISES, 'kg', TODAY);
    expect(i.records[0]).toMatchObject({ kind: 'reps', reps: 10, previous: 8 });
    expect(i.progress[0]).toMatchObject({ kind: 'reps', from: 8, to: 10, pct: 25 });
  });

  it('suggests the least-trained focus areas with familiar exercises first', () => {
    const entries = [entry(BENCH, 1, 80, 5), entry(BENCH, 4, 80, 5), entry(SQUAT, 3, 100, 5), entry(CURL, 20, 15, 10)];
    const i = computeInsights(entries, EXERCISES, 'kg', TODAY);
    const areas = i.suggestions.map((s) => s.area);
    // Never-trained areas come before Biceps (20 days ago) and Legs (once in 2 weeks).
    expect(areas).toEqual(['Shoulders', 'Triceps', 'Back']);
    const legs = i.focus.find((f) => f.area === 'Legs')!;
    expect(legs.days14).toBe(1);
    const shoulders = i.suggestions.find((s) => s.area === 'Shoulders')!;
    expect(shoulders.exercises.length).toBeGreaterThan(0);
  });

  it('puts exercises already logged first in a suggestion', () => {
    const others = [BENCH, SQUAT, ex('Overhead Press'), ex('Tricep Pushdown'), ex('Lat Pulldown')];
    const entries = [...others.flatMap((e) => [entry(e, 1, 50, 5), entry(e, 4, 50, 5)]), entry(CURL, 20, 15, 10)];
    const i = computeInsights(entries, EXERCISES, 'kg', TODAY);
    expect(i.suggestions.map((s) => s.area)).toEqual(['Biceps']);
    expect(i.suggestions[0].reason).toBe('Last trained 20 days ago.');
    expect(i.suggestions[0].exercises[0].name).toBe('Bicep Curl');
  });

  it('ignores entries for deleted exercises and future days', () => {
    const ghost = { ...entry(BENCH, 1, 80, 5), exerciseId: 'gone' };
    const future = entry(BENCH, -2, 80, 5);
    expect(computeInsights([ghost, future], EXERCISES, 'kg', TODAY).empty).toBe(true);
  });

  it('converts to the display unit', () => {
    const lb = { ...entry(BENCH, 0, 100, 1), unit: 'lb' as const };
    const i = computeInsights([entry(BENCH, 5, 40, 1), lb], EXERCISES, 'kg', TODAY);
    expect(i.records[0]).toMatchObject({ weight: 100, unit: 'lb', previous: 40 });
    expect(i.progress[0]).toMatchObject({ from: 40, to: 45.5 });
  });

  it('sets a next-week target from the recent average', () => {
    const entries = [entry(BENCH, 8, 80, 5), entry(BENCH, 9, 80, 5), entry(BENCH, 15, 80, 5)];
    const i = computeInsights(entries, EXERCISES, 'kg', TODAY);
    expect(i.target.average).toBe(0.8);
    expect(i.target.sessions).toBe(2);
  });
});
