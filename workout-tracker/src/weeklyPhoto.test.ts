import { describe, expect, it } from 'vitest';
import { WEEKLY_PHOTOS, photoForWeek, weekNumber } from './weeklyPhoto';

const FILES = new Set(
  Object.keys(import.meta.glob('../public/home-photos/*.jpg')).map((p) => p.replace('../public/home-photos/', '')),
);

describe('weekly Home photo', () => {
  it('ships every listed photo, each once', () => {
    for (const p of WEEKLY_PHOTOS) expect(FILES.has(p.file), p.file).toBe(true);
    expect(new Set(WEEKLY_PHOTOS.map((p) => p.file)).size).toBe(WEEKLY_PHOTOS.length);
    expect(FILES.size).toBe(WEEKLY_PHOTOS.length);
  });

  it('counts Monday weeks', () => {
    expect(weekNumber('1970-01-05')).toBe(0);
    expect(weekNumber('1970-01-11')).toBe(0);
    expect(weekNumber('1970-01-12')).toBe(1);
    // 2026-11-30 is a Monday
    expect(weekNumber('2026-12-06')).toBe(weekNumber('2026-11-30'));
    expect(weekNumber('2026-12-07')).toBe(weekNumber('2026-11-30') + 1);
  });

  it('keeps one photo all week and changes on Monday', () => {
    const week = ['2026-11-30', '2026-12-01', '2026-12-03', '2026-12-06'].map((d) => photoForWeek(d).file);
    expect(new Set(week).size).toBe(1);
    expect(photoForWeek('2026-12-07').file).not.toBe(week[0]);
  });

  it('shows every photo before repeating', () => {
    const files = new Set<string>();
    for (let w = 0; w < WEEKLY_PHOTOS.length; w++) {
      const d = new Date(Date.UTC(2026, 10, 30 + 7 * w)).toISOString().slice(0, 10);
      files.add(photoForWeek(d).file);
    }
    expect(files.size).toBe(WEEKLY_PHOTOS.length);
  });
});
