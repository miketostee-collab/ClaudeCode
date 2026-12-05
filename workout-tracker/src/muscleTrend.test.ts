import { describe, expect, it } from 'vitest';
import { defaultExerciseId, type Entry, type Exercise } from './db';
import { addDays } from './insights';
import { exerciseTrend, muscleTrends, primaryRegions, worseTrend } from './muscleTrend';

const ex = (name: string): Exercise => ({ id: defaultExerciseId(name) ?? name, name });
const BENCH = ex('Bench Press');
const FLY = ex('Dumbbell Fly');
const CURL = ex('Bicep Curl');
const PLANK = ex('Plank');
const STRETCH = ex('Seated Hamstring Stretch');
const CUSTOM = ex('Cable Chest Squeeze');

const TODAY = '2026-12-05';
let n = 0;
function entry(e: Exercise, daysAgo: number, weight: number, reps = 8, unit: 'kg' | 'lb' = 'kg'): Entry {
  const date = addDays(TODAY, -daysAgo);
  const [y, m, d] = date.split('-').map(Number);
  return { id: String(n++), exerciseId: e.id, date, timestamp: new Date(y, m - 1, d, 12).getTime(), unit, weight, reps };
}

describe('exerciseTrend', () => {
  it('compares the latest day with the first day in the window', () => {
    expect(exerciseTrend([entry(BENCH, 12, 60), entry(BENCH, 5, 62.5), entry(BENCH, 1, 65)], TODAY)).toBe('up');
    expect(exerciseTrend([entry(BENCH, 12, 60), entry(BENCH, 1, 57.5)], TODAY)).toBe('down');
    expect(exerciseTrend([entry(BENCH, 12, 60, 8), entry(BENCH, 1, 60, 10)], TODAY)).toBe('same');
  });
  it('compares a single session with the last time before the window', () => {
    expect(exerciseTrend([entry(BENCH, 30, 60), entry(BENCH, 20, 70), entry(BENCH, 2, 65)], TODAY)).toBe('down');
    expect(exerciseTrend([entry(BENCH, 2, 65)], TODAY)).toBe('same');
  });
  it('ignores sessions older than 2 weeks only', () => {
    expect(exerciseTrend([entry(BENCH, 14, 60)], TODAY)).toBeUndefined();
    expect(exerciseTrend([entry(BENCH, 13, 60), entry(BENCH, 0, 65)], TODAY)).toBe('up');
  });
  it('converts units and compares reps or seconds when there is no weight', () => {
    expect(exerciseTrend([entry(BENCH, 10, 60), entry(BENCH, 1, 135, 8, 'lb')], TODAY)).toBe('up');
    expect(exerciseTrend([entry(PLANK, 10, 0, 60), entry(PLANK, 1, 0, 45)], TODAY)).toBe('down');
  });
});

describe('muscleTrends', () => {
  it('picks the least positive trend for a shared muscle', () => {
    expect(worseTrend('up', 'same')).toBe('same');
    expect(worseTrend('down', 'up')).toBe('down');
    const t = muscleTrends(
      [entry(BENCH, 10, 60), entry(BENCH, 1, 65), entry(FLY, 9, 14), entry(FLY, 2, 14), entry(CURL, 8, 12), entry(CURL, 1, 14)],
      [BENCH, FLY, CURL],
      TODAY,
    );
    expect(t.get('chest')).toBe('same');
    expect(t.get('biceps')).toBe('up');
    expect(t.has('quads')).toBe(false);
  });
  it('leaves untrained muscles out, skips stretches and deleted exercises', () => {
    const t = muscleTrends([entry(STRETCH, 1, 0, 30), entry(ex('Gone'), 1, 50)], [STRETCH], TODAY);
    expect(t.size).toBe(0);
  });
  it('uses name keywords for a custom exercise without a guide', () => {
    expect(primaryRegions(CUSTOM)).toEqual(['chest']);
    expect(muscleTrends([entry(CUSTOM, 1, 20)], [CUSTOM], TODAY).get('chest')).toBe('same');
  });
});
