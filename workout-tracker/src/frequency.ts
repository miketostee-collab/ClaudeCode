import type { Entry, Workout } from './db';

/** How many recent workouts the builder's frequency dots cover (3 rows of 10). */
export const FREQUENCY_WORKOUTS = 30;

/**
 * The exercises logged in each of the last `count` workouts, most recent first.
 * A workout counts once it has at least one logged entry, so an empty workout that
 * was started but never filled in doesn't push older ones off the grid.
 */
export function recentWorkoutExercises(
  workouts: Pick<Workout, 'id' | 'date' | 'createdAt'>[],
  entries: Pick<Entry, 'exerciseId' | 'workoutId'>[],
  count = FREQUENCY_WORKOUTS,
): Set<string>[] {
  const logged = new Map<string, Set<string>>();
  for (const e of entries) {
    if (!e.workoutId) continue;
    let set = logged.get(e.workoutId);
    if (!set) logged.set(e.workoutId, (set = new Set()));
    set.add(e.exerciseId);
  }
  return [...workouts]
    .filter((w) => logged.has(w.id))
    .sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1))
    .slice(0, count)
    .map((w) => logged.get(w.id)!);
}

/**
 * One value per dot, most recent workout first: true if the exercise was logged in that
 * workout, false if not, null where there is no workout yet (fewer than `count` so far).
 */
export function frequencyDots(recent: Set<string>[], exerciseId: string, count = FREQUENCY_WORKOUTS): (boolean | null)[] {
  return Array.from({ length: count }, (_, i) => (i < recent.length ? recent[i].has(exerciseId) : null));
}
