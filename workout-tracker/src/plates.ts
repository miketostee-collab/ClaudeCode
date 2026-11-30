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

/** Every total on the reference page: 20 kg (just the bar) to 160 kg in 5 kg steps. */
export function referenceTotals(from = 20, to = 160, step = 5): number[] {
  const out: number[] = [];
  for (let t = from; t <= to; t += step) out.push(t);
  return out;
}
