import { describe, expect, it } from 'vitest';
import { bubbleSpecs, BUBBLE_COUNT } from './celebrate';

describe('bubbleSpecs', () => {
  it('makes a handful of quick bubbles spread across the screen', () => {
    for (const r of [() => 0, () => 0.999, Math.random]) {
      const bubbles = bubbleSpecs(BUBBLE_COUNT, r);
      expect(bubbles).toHaveLength(BUBBLE_COUNT);
      for (const b of bubbles) {
        expect(b.left).toBeGreaterThanOrEqual(8);
        expect(b.left).toBeLessThanOrEqual(84);
        expect(b.delay + b.duration).toBeLessThanOrEqual(2200);
      }
      const lefts = bubbles.map((b) => b.left);
      expect([...lefts].sort((a, b) => a - b)).toEqual(lefts);
    }
  });
});
