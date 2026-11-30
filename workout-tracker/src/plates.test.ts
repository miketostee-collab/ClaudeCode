import { describe, expect, it } from 'vitest';
import { BAR_KG, platesPerSide, referenceTotals } from './plates';

const kgs = (t: number) => platesPerSide(t)?.map((p) => p.kg);

describe('platesPerSide', () => {
  it('is just the bar at 20 kg', () => {
    expect(kgs(20)).toEqual([]);
  });

  it('uses the fewest plates, heaviest first', () => {
    expect(kgs(25)).toEqual([2.5]);
    expect(kgs(30)).toEqual([5]);
    expect(kgs(40)).toEqual([10]);
    expect(kgs(50)).toEqual([15]);
    expect(kgs(60)).toEqual([20]);
    expect(kgs(65)).toEqual([20, 2.5]);
    expect(kgs(90)).toEqual([20, 15]);
    expect(kgs(135)).toEqual([20, 20, 15, 2.5]);
    expect(kgs(155)).toEqual([20, 20, 20, 5, 2.5]);
    expect(kgs(160)).toEqual([20, 20, 20, 10]);
  });

  it('covers every reference total exactly, evenly on both sides', () => {
    const totals = referenceTotals();
    expect(totals[0]).toBe(20);
    expect(totals.at(-1)).toBe(160);
    expect(totals).toHaveLength(29);
    for (const t of totals) {
      const side = kgs(t);
      expect(side, `${t} kg`).not.toBeNull();
      expect(BAR_KG + 2 * side!.reduce((a, b) => a + b, 0)).toBe(t);
    }
  });

  it('refuses totals it cannot make', () => {
    expect(platesPerSide(10)).toBeNull();
    expect(platesPerSide(22)).toBeNull();
  });
});
