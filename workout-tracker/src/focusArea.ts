import type { Exercise } from './db';
import { guideFor } from './exerciseGuide';
import { muscleRegions, type MuscleRegion } from './muscleMap';

/** The focus areas offered when building a new workout. */
export const FOCUS_AREAS = ['Legs', 'Chest', 'Shoulders', 'Biceps', 'Triceps', 'Back'] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

/** Which focus area each body-diagram region belongs to (core and forearms belong to none). */
const AREA_OF_REGION: Partial<Record<MuscleRegion, FocusArea>> = {
  quads: 'Legs',
  hamstrings: 'Legs',
  glutes: 'Legs',
  adductors: 'Legs',
  calves: 'Legs',
  tibialis: 'Legs',
  chest: 'Chest',
  frontDelts: 'Shoulders',
  sideDelts: 'Shoulders',
  rearDelts: 'Shoulders',
  rotatorCuff: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  lats: 'Back',
  upperBack: 'Back',
  lowerBack: 'Back',
  traps: 'Back',
};

/**
 * Name keywords for custom exercises that have no guide yet. First match wins, so the
 * leg ones ("leg curl", "leg extension") come before the arm ones.
 */
const NAME_RULES: [RegExp, FocusArea][] = [
  [/squat|lunge|leg|calf|calves|glute|hamstring|quad|hip thrust|step.?up|deadlift|rdl/, 'Legs'],
  [/tricep|push.?down|skull|dip|close.?grip/, 'Triceps'],
  [/bench|chest|fly|flye|pec|push.?up/, 'Chest'],
  [/shoulder|overhead|military|lateral raise|front raise|delt|arnold|face pull|upright row/, 'Shoulders'],
  [/curl|bicep/, 'Biceps'],
  [/row|pull.?up|chin.?up|pulldown|pull.?down|lat\b|back|shrug/, 'Back'],
];

/**
 * The focus areas an exercise trains, from the primary muscles in its guide (built-in or
 * EXTRA_GUIDES), or from keywords in its name when it has no guide.
 */
export function focusAreasFor(exercise: Pick<Exercise, 'id' | 'name'>): FocusArea[] {
  const guide = guideFor(exercise);
  if (guide) {
    const areas = new Set<FocusArea>();
    for (const m of guide.primary) {
      for (const r of muscleRegions(m)) {
        const a = AREA_OF_REGION[r];
        if (a) areas.add(a);
      }
    }
    return FOCUS_AREAS.filter((a) => areas.has(a));
  }
  const name = exercise.name.toLowerCase();
  const rule = NAME_RULES.find(([test]) => test.test(name));
  return rule ? [rule[1]] : [];
}

/** The category tag for static holds (plank, wall sit…), shown and filterable next to the focus areas. */
export const ISOMETRIC = 'Isometric';

/** What the workout builder can shortlist by: a focus area, or all the isometric holds. */
export const BUILDER_FOCUSES = [...FOCUS_AREAS, ISOMETRIC] as const;
export type BuilderFocus = (typeof BUILDER_FOCUSES)[number];

/** Name keywords for a custom exercise without a guide that is still clearly a static hold. */
const ISOMETRIC_NAME = /isometric|\biso\b|plank|wall ?sit|\bholds?\b|dead ?hang|l-?sit|hollow/;

/** Whether an exercise is an isometric hold: flagged in its guide, or by its name when it has no guide. */
export function isIsometric(exercise: Pick<Exercise, 'id' | 'name'>): boolean {
  const guide = guideFor(exercise);
  if (guide) return !!guide.isometric;
  return ISOMETRIC_NAME.test(exercise.name.toLowerCase());
}

/** Splits exercises into the shortlist for a focus area (or Isometric) and the rest, keeping their order. */
export function shortlist<E extends Pick<Exercise, 'id' | 'name'>>(exercises: E[], focus: BuilderFocus): { matches: E[]; others: E[] } {
  const matches: E[] = [];
  const others: E[] = [];
  const test = focus === ISOMETRIC ? isIsometric : (e: E) => focusAreasFor(e).includes(focus);
  for (const e of exercises) (test(e) ? matches : others).push(e);
  return { matches, others };
}
