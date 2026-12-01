import { describe, expect, it } from 'vitest';
import { BAR_KG, MAX_TOTAL_KG, parseKg, plateLoad, platesPerSide } from './plates';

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
    expect(kgs(200)).toEqual([20, 20, 20, 20, 10]);
  });

  it('loads every 5 kg step up to the maximum exactly, evenly on both sides', () => {
    for (let t = BAR_KG; t <= MAX_TOTAL_KG; t += 5) {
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

describe('parseKg', () => {
  it('reads whole, decimal and comma numbers', () => {
    expect(parseKg('80')).toBe(80);
    expect(parseKg(' 82.5 ')).toBe(82.5);
    expect(parseKg('82,5')).toBe(82.5);
  });
  it('is null when blank and NaN when not a number', () => {
    expect(parseKg('')).toBeNull();
    expect(parseKg('  ')).toBeNull();
    expect(parseKg('abc')).toBeNaN();
    expect(parseKg('-5')).toBeNaN();
    expect(parseKg('.')).toBeNaN();
  });
});

describe('plateLoad', () => {
  it('gives the plates for a loadable total', () => {
    const r = plateLoad('100');
    expect(r.kind).toBe('ok');
    expect(r.kind === 'ok' && r.plates.map((p) => p.kg)).toEqual([20, 20]);
    expect(plateLoad('20')).toMatchObject({ kind: 'ok', plates: [] });
  });

  it('explains blank, non-numbers and out-of-range totals', () => {
    expect(plateLoad('')).toEqual({ kind: 'empty' });
    expect(plateLoad('x')).toEqual({ kind: 'invalid' });
    expect(plateLoad('15')).toEqual({ kind: 'below', total: 15 });
    expect(plateLoad('205')).toEqual({ kind: 'above', total: 205 });
    expect(plateLoad('200').kind).toBe('ok');
  });

  it('suggests the nearest loadable totals when it cannot be made exactly', () => {
    expect(plateLoad('82')).toEqual({ kind: 'inexact', total: 82, lower: 80, upper: 85 });
    expect(plateLoad('82.5')).toEqual({ kind: 'inexact', total: 82.5, lower: 80, upper: 85 });
    expect(plateLoad('21')).toEqual({ kind: 'inexact', total: 21, lower: 20, upper: 25 });
    expect(plateLoad('198')).toEqual({ kind: 'inexact', total: 198, lower: 195, upper: 200 });
  });
});
