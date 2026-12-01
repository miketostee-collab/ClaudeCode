/**
 * Barbell plate loading for the weight calculator on Settings (screens/PlateCalculator.tsx).
 * Static reference data in kg, not stored or synced.
 */

export const BAR_KG = 20;

/** The gym's plates, heaviest first, with their colours. */
export const PLATES = [
  { kg: 20, name: 'Blue', color: '#1f6fd1', text: '#ffffff' },
  { kg: 15, name: 'Yellow', color: '#f2c21b', text: '#1d1d1d' },
  { kg: 10, name: 'Green', color: '#23a047', text: '#ffffff' },
  { kg: 5, name: 'Grey', color: '#8b939e', text: '#ffffff' },
  { kg: 2.5, name: 'Red', color: '#d93025', text: '#ffffff' },
] as const;

export type Plate = (typeof PLATES)[number];

/**
 * Plates for ONE side of the bar, heaviest first (innermost first), for a total including the
 * bar: half of (total − bar) per side, fewest plates (heaviest first). Null if it can't be made.
 */
export function platesPerSide(total: number, bar = BAR_KG): Plate[] | null {
  let left = (total - bar) / 2;
  if (left < 0) return null;
  const out: Plate[] = [];
  for (const p of PLATES) {
    while (left >= p.kg - 1e-9) {
      out.push(p);
      left -= p.kg;
    }
  }
  return Math.abs(left) < 1e-9 ? out : null;
}

/** Heaviest total the calculator handles (plates still fit on the drawing). */
export const MAX_TOTAL_KG = 200;

/** Smallest jump between loadable totals: the lightest plate on each side. */
export const STEP_KG = 2 * PLATES[PLATES.length - 1].kg;

export type PlateLoad =
  | { kind: 'empty' }
  | { kind: 'invalid' }
  | { kind: 'below'; total: number }
  | { kind: 'above'; total: number }
  | { kind: 'inexact'; total: number; lower: number; upper: number }
  | { kind: 'ok'; total: number; plates: Plate[] };

/** Reads what was typed ("82.5" or "82,5") as kg; null if blank, NaN if not a number. */
export function parseKg(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return null;
  return /^\d*\.?\d*$/.test(t) && t !== '.' ? Number(t) : NaN;
}

/**
 * What the calculator shows for a typed total: the plates per side, or why it can't be loaded
 * (below the bar, over MAX_TOTAL_KG, or not a multiple of STEP_KG, with the nearest loadable totals).
 */
export function plateLoad(text: string): PlateLoad {
  const total = parseKg(text);
  if (total === null) return { kind: 'empty' };
  if (Number.isNaN(total)) return { kind: 'invalid' };
  if (total < BAR_KG) return { kind: 'below', total };
  if (total > MAX_TOTAL_KG) return { kind: 'above', total };
  const plates = platesPerSide(total);
  if (plates) return { kind: 'ok', total, plates };
  const lower = BAR_KG + Math.floor((total - BAR_KG) / STEP_KG) * STEP_KG;
  return { kind: 'inexact', total, lower, upper: Math.min(lower + STEP_KG, MAX_TOTAL_KG) };
}
