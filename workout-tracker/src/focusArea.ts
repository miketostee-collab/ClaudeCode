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

/** The category tag for static holds (plank, wall sit…), offered and filterable next to the focus areas. */
export const ISOMETRIC = 'Isometric';

/** The category tag for stretches (hamstring stretch, child's pose…), offered and filterable like Isometric. */
export const STRETCH = 'Stretch';

/** What the workout builder can shortlist by: the focus areas, plus all the isometric holds or all the stretches. */
export const BUILDER_FOCUSES = [...FOCUS_AREAS, ISOMETRIC, STRETCH] as const;
export type BuilderFocus = (typeof BUILDER_FOCUSES)[number];

/** Name keywords for a custom exercise without a guide that is still clearly a static hold. */
const ISOMETRIC_NAME = /isometric|\biso\b|plank|wall ?sit|\bholds?\b|dead ?hang|l-?sit|hollow/;

/** Whether an exercise is an isometric hold: flagged in its guide, or by its name when it has no guide. */
export function isIsometric(exercise: Pick<Exercise, 'id' | 'name'>): boolean {
  const guide = guideFor(exercise);
  if (guide) return !!guide.isometric;
  return ISOMETRIC_NAME.test(exercise.name.toLowerCase());
}

/** Name keywords for a custom exercise without a guide that is clearly a stretch. */
const STRETCH_NAME = /stretch|child'?s pose|cat.?cow|pigeon|cobra|yoga|mobility/;

/** Whether an exercise is a stretch: flagged in its guide, or by its name when it has no guide. */
export function isStretch(exercise: Pick<Exercise, 'id' | 'name'>): boolean {
  const guide = guideFor(exercise);
  if (guide) return !!guide.stretch;
  return STRETCH_NAME.test(exercise.name.toLowerCase());
}

/** The category tag shown on an exercise (Isometric or Stretch), if it has one. */
export function exerciseTag(exercise: Pick<Exercise, 'id' | 'name'>): typeof ISOMETRIC | typeof STRETCH | undefined {
  if (isStretch(exercise)) return STRETCH;
  if (isIsometric(exercise)) return ISOMETRIC;
  return undefined;
}

/** Whether an exercise is logged as seconds held (isometric holds and stretches) rather than reps. */
export function isTimed(exercise: Pick<Exercise, 'id' | 'name'>): boolean {
  return exerciseTag(exercise) !== undefined;
}

/**
 * Splits exercises into the shortlist for one or more focus areas, Isometric or Stretch (an
 * exercise matches if it trains any of the areas, is a hold when Isometric is picked, or is a
 * stretch when Stretch is picked), and the rest, keeping their order.
 */
export function shortlist<E extends Pick<Exercise, 'id' | 'name'>>(
  exercises: E[],
  focus: BuilderFocus | readonly BuilderFocus[],
): { matches: E[]; others: E[] } {
  const picked: readonly BuilderFocus[] = typeof focus === 'string' ? [focus] : focus;
  const holds = picked.includes(ISOMETRIC);
  const stretches = picked.includes(STRETCH);
  const matches: E[] = [];
  const others: E[] = [];
  for (const e of exercises) {
    const trains = focusAreasFor(e);
    const hit =
      (holds && isIsometric(e)) ||
      (stretches && isStretch(e)) ||
      picked.some((a) => a !== ISOMETRIC && a !== STRETCH && trains.includes(a));
    (hit ? matches : others).push(e);
  }
  return { matches, others };
}

/** Selected focus areas in the picker's order, joined for a workout name, e.g. "Chest + Triceps". */
export function focusName(areas: readonly BuilderFocus[]): string {
  return BUILDER_FOCUSES.filter((a) => areas.includes(a)).join(' + ');
}

/** The builder's three sections, in order: weight exercises, then isometric holds, then stretches. */
export const KIND_SECTIONS = ['Weight exercises', 'Isometric exercises', 'Stretch exercises'] as const;
export type KindSection = (typeof KIND_SECTIONS)[number];

/** Splits exercises into the builder's sections (keeping their order), leaving out empty ones. */
export function groupByKind<E extends Pick<Exercise, 'id' | 'name'>>(exercises: E[]): { section: KindSection; exercises: E[] }[] {
  const groups = new Map<KindSection, E[]>(KIND_SECTIONS.map((k) => [k, []]));
  for (const e of exercises) {
    const tag = exerciseTag(e);
    groups.get(tag === STRETCH ? 'Stretch exercises' : tag === ISOMETRIC ? 'Isometric exercises' : 'Weight exercises')!.push(e);
  }
  return KIND_SECTIONS.map((section) => ({ section, exercises: groups.get(section)! })).filter((g) => g.exercises.length > 0);
}
