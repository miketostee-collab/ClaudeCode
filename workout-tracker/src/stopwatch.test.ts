import { describe, expect, it } from 'vitest';
import { STOPPED, elapsed, formatElapsed, isRunning, parseStopwatch, start, stop } from './stopwatch';

describe('stopwatch', () => {
  it('counts from start, pauses on stop and resumes', () => {
    let s = start(STOPPED, 1000);
    expect(isRunning(s)).toBe(true);
    expect(elapsed(s, 6000)).toBe(5000);
    s = stop(s, 6000);
    expect(isRunning(s)).toBe(false);
    expect(elapsed(s, 99_000)).toBe(5000);
    s = start(s, 10_000);
    expect(elapsed(s, 12_500)).toBe(7500);
  });

  it('ignores a second start or stop', () => {
    const s = start(STOPPED, 1000);
    expect(start(s, 5000)).toBe(s);
    expect(stop(STOPPED, 5000)).toBe(STOPPED);
  });

  it('formats minutes and seconds', () => {
    expect(formatElapsed(0)).toBe('0:00');
    expect(formatElapsed(999)).toBe('0:00');
    expect(formatElapsed(247_000)).toBe('4:07');
    expect(formatElapsed(75 * 60_000 + 30_000)).toBe('75:30');
  });

  it('reads saved state and falls back when it is missing or broken', () => {
    expect(parseStopwatch(null)).toEqual(STOPPED);
    expect(parseStopwatch('nope')).toEqual(STOPPED);
    expect(parseStopwatch('{"elapsedMs":5000,"startedAt":123}')).toEqual({ elapsedMs: 5000, startedAt: 123 });
    expect(parseStopwatch('{"elapsedMs":-1,"startedAt":"x"}')).toEqual(STOPPED);
  });
});
