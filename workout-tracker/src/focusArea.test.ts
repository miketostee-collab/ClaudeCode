import { describe, expect, it } from 'vitest';
import { DEFAULT_EXERCISES, defaultExerciseId } from './db';
import { EXTRA_GUIDES } from './exerciseGuide';
import { FOCUS_AREAS, exerciseTag, groupByKind, focusAreasFor, focusName, isIsometric, isStretch, isTimed, shortlist } from './focusArea';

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

  it('gives every built-in and guided custom exercise at least one area, apart from the core holds', () => {
    const coreOnly = ['Plank', 'Side Plank'];
    for (const name of DEFAULT_EXERCISES) {
      if (coreOnly.includes(name)) expect(focusAreasFor(builtIn(name)), name).toEqual([]);
      else expect(focusAreasFor(builtIn(name)), name).not.toEqual([]);
    }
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

  it('tags the ten isometric holds, and only them, among the built-ins', () => {
    const iso = DEFAULT_EXERCISES.filter((n) => isIsometric(builtIn(n)));
    expect(iso).toEqual([
      'Plank',
      'Side Plank',
      'Wall Sit',
      'Glute Bridge Hold',
      'Split Squat Hold',
      'Dead Hang',
      'Superman Hold',
      'Bicep Curl Hold',
      'Lateral Raise Hold',
      'Push-up Hold',
    ]);
    // A hold still sits in its muscle group too.
    expect(focusAreasFor(builtIn('Wall Sit'))).toEqual(['Legs']);
    expect(focusAreasFor(builtIn('Push-up Hold'))).toEqual(['Chest', 'Triceps']);
    expect(focusAreasFor(builtIn('Bicep Curl Hold'))).toEqual(['Biceps']);
    expect(focusAreasFor(builtIn('Lateral Raise Hold'))).toEqual(['Shoulders']);
    expect(focusAreasFor(builtIn('Dead Hang'))).toEqual(['Back']);
  });

  it('shortlists isometric holds, by guide or by name for custom exercises', () => {
    const list = [builtIn('Squat'), builtIn('Wall Sit'), { id: 'c1', name: 'Hollow body hold' }, { id: 'c2', name: 'Cable crunch' }, builtIn('Plank')];
    const { matches, others } = shortlist(list, 'Isometric');
    expect(matches.map((e) => e.name)).toEqual(['Wall Sit', 'Hollow body hold', 'Plank']);
    expect(others.map((e) => e.name)).toEqual(['Squat', 'Cable crunch']);
    // Combined with an area it's the union, and the name lists Isometric last.
    expect(shortlist(list, ['Isometric', 'Legs']).matches.map((e) => e.name)).toEqual(['Squat', 'Wall Sit', 'Hollow body hold', 'Plank']);
    expect(focusName(['Isometric', 'Legs'])).toBe('Legs + Isometric');
    expect(isIsometric({ id: 'x', name: 'Isometric neck press' })).toBe(true);
    expect(isIsometric({ id: 'x', name: 'L-sit' })).toBe(true);
    expect(isIsometric({ id: 'x', name: 'Holdsworth row' })).toBe(false);
  });

  it('tags the twenty stretches, and only them, among the built-ins, covering every focus area', () => {
    const stretches = DEFAULT_EXERCISES.filter((n) => isStretch(builtIn(n)));
    expect(stretches).toHaveLength(20);
    expect(stretches.every((n) => exerciseTag(builtIn(n)) === 'Stretch' && !isIsometric(builtIn(n)))).toBe(true);
    for (const area of FOCUS_AREAS) {
      expect(stretches.filter((n) => focusAreasFor(builtIn(n)).includes(area)).length, area).toBeGreaterThanOrEqual(2);
    }
    // A stretch still sits in its muscle group.
    expect(focusAreasFor(builtIn('Seated Hamstring Stretch'))).toEqual(['Legs']);
    expect(focusAreasFor(builtIn('Overhead Triceps Stretch'))).toEqual(['Triceps']);
    expect(focusAreasFor(builtIn("Child's Pose"))).toEqual(['Back']);
  });

  it('shortlists stretches, by guide or by name for custom exercises, and logs them in seconds', () => {
    const list = [builtIn('Squat'), builtIn('Wall Calf Stretch'), { id: 'c1', name: 'Pigeon pose' }, builtIn('Plank'), { id: 'c2', name: 'Neck stretch' }];
    expect(shortlist(list, 'Stretch').matches.map((e) => e.name)).toEqual(['Wall Calf Stretch', 'Pigeon pose', 'Neck stretch']);
    expect(shortlist(list, ['Stretch', 'Isometric']).matches.map((e) => e.name)).toEqual(['Wall Calf Stretch', 'Pigeon pose', 'Plank', 'Neck stretch']);
    expect(focusName(['Stretch', 'Isometric', 'Back'])).toBe('Back + Isometric + Stretch');
    expect(isTimed(builtIn('Wall Calf Stretch'))).toBe(true);
    expect(isTimed(builtIn('Plank'))).toBe(true);
    expect(isTimed(builtIn('Squat'))).toBe(false);
    expect(exerciseTag(builtIn('Squat'))).toBeUndefined();
  });

  it('groups the builder list into weight, isometric and stretch sections, leaving out empty ones', () => {
    const list = [builtIn('Wall Calf Stretch'), builtIn('Squat'), builtIn('Plank'), { id: 'c1', name: 'Neck stretch' }, builtIn('Bench Press')];
    expect(groupByKind(list).map((g) => [g.section, g.exercises.map((e) => e.name)])).toEqual([
      ['Weight exercises', ['Squat', 'Bench Press']],
      ['Isometric exercises', ['Plank']],
      ['Stretch exercises', ['Wall Calf Stretch', 'Neck stretch']],
    ]);
    expect(groupByKind([builtIn('Squat')]).map((g) => g.section)).toEqual(['Weight exercises']);
  });
});
