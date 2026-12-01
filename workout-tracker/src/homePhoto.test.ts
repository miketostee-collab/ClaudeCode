import { describe, expect, it } from 'vitest';
import { HOME_PHOTOS, dayNumber, photoForDay } from './homePhoto';

const FILES = new Set(
  Object.keys(import.meta.glob('../public/home-photos/*.jpg')).map((p) => p.replace('../public/home-photos/', '')),
);

const addDays = (n: number) => new Date(Date.UTC(2026, 11, 1 + n)).toISOString().slice(0, 10);

describe('Home photo of the day', () => {
  it('ships every listed photo, each once', () => {
    for (const p of HOME_PHOTOS) expect(FILES.has(p.file), p.file).toBe(true);
    expect(new Set(HOME_PHOTOS.map((p) => p.file)).size).toBe(HOME_PHOTOS.length);
    expect(FILES.size).toBe(HOME_PHOTOS.length);
  });

  it('counts days', () => {
    expect(dayNumber('1970-01-01')).toBe(0);
    expect(dayNumber('2026-12-02')).toBe(dayNumber('2026-12-01') + 1);
    expect(dayNumber('2027-01-01')).toBe(dayNumber('2026-12-31') + 1);
  });

  it('changes every day and shows every photo before repeating', () => {
    const files = Array.from({ length: HOME_PHOTOS.length }, (_, i) => photoForDay(addDays(i)).file);
    expect(new Set(files).size).toBe(HOME_PHOTOS.length);
    expect(photoForDay(addDays(HOME_PHOTOS.length)).file).toBe(files[0]);
  });
});
