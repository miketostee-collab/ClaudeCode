import { describe, expect, it } from 'vitest';
import { convertWeight, fmtNum, relativeDay, relativeTime, formatMaxSet } from './prefs';

describe('helpers', () => {
  it('converts weights to the nearest 0.5', () => {
    expect(convertWeight(100, 'kg', 'lb')).toBe(220.5);
    expect(convertWeight(225, 'lb', 'kg')).toBe(102);
    expect(convertWeight(80, 'lb', 'lb')).toBe(80);
  });

  it('describes days relative to today', () => {
    expect(relativeDay('2026-11-24', '2026-11-24')).toBe('Today');
    expect(relativeDay('2026-11-23', '2026-11-24')).toBe('Yesterday');
    expect(relativeDay('2026-11-20', '2026-11-24')).toBe('4 days ago');
    expect(relativeDay('2026-11-25', '2026-11-24')).toBe('Tomorrow');
    expect(relativeDay('2026-11-27', '2026-11-24')).toBe('In 3 days');
  });

  it('formats a max set', () => {
    expect(formatMaxSet({ weight: 92.5, reps: 5, unit: 'kg' })).toBe('92.5 kg × 5');
    expect(formatMaxSet({ weight: 0, reps: 45, unit: 'kg' }, true)).toBe('0 kg × 45 s');
  });

  it('formats numbers without trailing zeros', () => {
    expect(fmtNum(185)).toBe('185');
    expect(fmtNum(102.5)).toBe('102.5');
  });
});

describe('relativeTime', () => {
  it('describes how long ago', () => {
    const now = Date.parse('2026-11-24T12:00:00');
    expect(relativeTime(now - 10_000, now)).toBe('just now');
    expect(relativeTime(now - 5 * 60_000, now)).toBe('5 min ago');
    expect(relativeTime(now - 3 * 3600_000, now)).toBe('3 h ago');
  });
});
