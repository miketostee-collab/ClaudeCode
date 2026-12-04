import { describe, expect, it } from 'vitest';
import { DEFAULT_EXERCISES, defaultExerciseId } from './db';
import { EXTRA_GUIDES } from './exerciseGuide';
import { FOCUS_AREAS, focusAreasFor, focusName, shortlist } from './focusArea';

const builtIn = (name: string) => ({ id: defaultExerciseId(name)!, name });

describe('focus areas', () => {
  it('puts built-in exercises in the expected areas', () => {
    expect(focusAreasFor(builtIn('Bench Press'))).toEqual(['Chest']);
    expect(focusAreasFor(builtIn('Squat'))).toEqual(['Legs']);
    expect(focusAreasFor(builtIn('Overhead Press'))).toEqual(['Shoulders']);
    expect(focusAreasFor(builtIn('Bicep Curl'))).toEqual(['Biceps']);
    expect(focusAreasFor(builtIn('Skull Crusher'))).toEqual(['Triceps']);
    expect(focusAreasFor(builtIn('Lat Pulldown'))).toEqual(['Back']);
    // Compound lifts appear under each area they mainly train.
    expect(focusAreasFor(builtIn('Deadlift'))).toEqual(['Legs', 'Back']);
    expect(focusAreasFor(builtIn('Dips'))).toEqual(['Chest', 'Triceps']);
  });

  it('gives every built-in and guided custom exercise at least one area', () => {
    for (const name of DEFAULT_EXERCISES) expect(focusAreasFor(builtIn(name)), name).not.toEqual([]);
    for (const name of Object.keys(EXTRA_GUIDES)) expect(focusAreasFor({ id: 'custom', name }), name).not.toEqual([]);
  });

  it('offers several built-ins for every area', () => {
    const all = DEFAULT_EXERCISES.map(builtIn);
    for (const f of FOCUS_AREAS) expect(shortlist(all, f).matches.length, f).toBeGreaterThanOrEqual(2);
  });

  it('uses the custom guide, matched by name, for custom exercises', () => {
    expect(focusAreasFor({ id: 'abc', name: 'front raise' })).toEqual(['Shoulders']);
  });

  it('falls back to name keywords for custom exercises without a guide', () => {
    expect(focusAreasFor({ id: 'a', name: 'Hack squat' })).toEqual(['Legs']);
    expect(focusAreasFor({ id: 'b', name: 'Seated leg curl machine' })).toEqual(['Legs']);
    expect(focusAreasFor({ id: 'c', name: 'Preacher curl' })).toEqual(['Biceps']);
    expect(focusAreasFor({ id: 'd', name: 'Cable crossover chest' })).toEqual(['Chest']);
    expect(focusAreasFor({ id: 'e', name: 'Overhead rope extension (tricep)' })).toEqual(['Triceps']);
    expect(focusAreasFor({ id: 'f', name: 'T-bar row' })).toEqual(['Back']);
    expect(focusAreasFor({ id: 'g', name: 'Plank' })).toEqual([]);
  });

  it('splits exercises into the shortlist and the rest, keeping order', () => {
    const list = ['Squat', 'Bench Press', 'Leg Press', 'Bicep Curl'].map(builtIn);
    const { matches, others } = shortlist(list, 'Legs');
    expect(matches.map((e) => e.name)).toEqual(['Squat', 'Leg Press']);
    expect(others.map((e) => e.name)).toEqual(['Bench Press', 'Bicep Curl']);
  });

  it('shortlists the union of several focus areas, keeping order', () => {
    const list = ['Squat', 'Bench Press', 'Leg Press', 'Bicep Curl', 'Barbell Row'].map(builtIn);
    const { matches, others } = shortlist(list, ['Legs', 'Biceps']);
    expect(matches.map((e) => e.name)).toEqual(['Squat', 'Leg Press', 'Bicep Curl']);
    expect(others.map((e) => e.name)).toEqual(['Bench Press', 'Barbell Row']);
    expect(shortlist(list, []).matches).toEqual([]);
  });

  it('names a multi-area workout in picker order', () => {
    expect(focusName(['Triceps', 'Chest'])).toBe('Chest + Triceps');
    expect(focusName(['Back'])).toBe('Back');
    expect(focusName([])).toBe('');
  });
});
