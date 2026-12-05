import { describe, expect, it } from 'vitest';
import { frequencyDots, recentWorkoutExercises } from './frequency';

const w = (id: string, date: string, createdAt = 0) => ({ id, date, createdAt });
const e = (exerciseId: string, workoutId?: string) => ({ exerciseId, workoutId });

describe('frequency dots', () => {
  it('lists the exercises logged per workout, most recent first, skipping empty workouts and quick logs', () => {
    const recent = recentWorkoutExercises(
      [w('a', '2026-12-01'), w('b', '2026-12-03'), w('c', '2026-12-04'), w('d', '2026-12-02')],
      [e('squat', 'a'), e('bench', 'b'), e('squat', 'b'), e('row', 'd'), e('curl')],
    );
    expect(recent.map((s) => [...s].sort())).toEqual([['bench', 'squat'], ['row'], ['squat']]);
  });

  it('keeps only the last 30 workouts', () => {
    const workouts = Array.from({ length: 35 }, (_, i) => w(`w${i}`, `2026-10-${String(i + 1).padStart(2, '0')}`));
    const entries = workouts.map((x, i) => e(i < 5 ? 'old' : 'new', x.id));
    const recent = recentWorkoutExercises(workouts, entries);
    expect(recent).toHaveLength(30);
    expect(frequencyDots(recent, 'old').filter(Boolean)).toHaveLength(0);
    expect(frequencyDots(recent, 'new').every(Boolean)).toBe(true);
  });

  it('marks dots with no workout yet as null', () => {
    const recent = recentWorkoutExercises([w('a', '2026-12-01'), w('b', '2026-12-02')], [e('squat', 'a'), e('bench', 'b')]);
    const dots = frequencyDots(recent, 'squat');
    expect(dots).toHaveLength(30);
    expect(dots.slice(0, 3)).toEqual([false, true, null]);
  });
});
