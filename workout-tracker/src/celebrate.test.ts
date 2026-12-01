import { describe, expect, it } from 'vitest';
import { bubbleSpecs, BUBBLE_COUNT, RISE_MS, STREAM_MS } from './celebrate';

describe('bubbleSpecs', () => {
  it('streams bubbles out one after another over two seconds, each rising slowly', () => {
    for (const r of [() => 0, () => 0.999, Math.random]) {
      const bubbles = bubbleSpecs(BUBBLE_COUNT, r);
      expect(bubbles).toHaveLength(BUBBLE_COUNT);
      for (const b of bubbles) {
        expect(b.left).toBeGreaterThanOrEqual(8);
        expect(b.left).toBeLessThanOrEqual(84);
        expect(b.duration).toBeGreaterThanOrEqual(RISE_MS[0]);
        expect(b.duration).toBeLessThanOrEqual(RISE_MS[1]);
      }
      const delays = bubbles.map((b) => b.delay);
      expect([...delays].sort((a, b) => a - b)).toEqual(delays);
      expect(delays[0]).toBeLessThan(100);
      expect(delays[delays.length - 1]).toBeGreaterThanOrEqual(STREAM_MS * 0.9);
      expect(delays[delays.length - 1]).toBeLessThanOrEqual(STREAM_MS);
      // every lane used once
      const lanes = new Set(bubbles.map((b) => Math.floor((b.left - 8) / (76 / BUBBLE_COUNT))));
      expect(lanes.size).toBe(BUBBLE_COUNT);
    }
  });
});
