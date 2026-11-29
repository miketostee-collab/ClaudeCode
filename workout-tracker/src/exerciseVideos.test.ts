import { describe, expect, it } from 'vitest';
import { defaultExerciseId } from './db';
import { EXTRA_GUIDES, GUIDES } from './exerciseGuide';
import { formatLength, searchUrl, VIDEOS, videoFor } from './exerciseVideos';

describe('exercise videos', () => {
  it('has a short video for every guide', () => {
    const guides = [...Object.keys(GUIDES), ...Object.keys(EXTRA_GUIDES)].sort();
    expect(Object.keys(VIDEOS).sort()).toEqual(guides);
    const ids = new Set<string>();
    for (const [name, v] of Object.entries(VIDEOS)) {
      expect(v.id, name).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(v.seconds, name).toBeGreaterThan(0);
      expect(v.seconds, name).toBeLessThanOrEqual(180);
      expect(v.channel, name).toBeTruthy();
      ids.add(v.id);
    }
    expect(ids.size).toBe(Object.keys(VIDEOS).length);
  });

  it('uses your own link first, then the built-in video, then a search', () => {
    const squat = { id: defaultExerciseId('Squat')!, name: 'Back Squat' };
    expect(videoFor(squat)).toEqual({
      kind: 'built-in',
      url: `https://www.youtube.com/watch?v=${VIDEOS.Squat.id}`,
      video: VIDEOS.Squat,
    });
    expect(videoFor({ ...squat, videoUrl: 'https://youtu.be/abc' })).toEqual({ kind: 'own', url: 'https://youtu.be/abc' });
    expect(videoFor({ id: 'x', name: 'farmers carry' }).kind).toBe('built-in');
    expect(videoFor({ id: 'x', name: 'Cable Crunch' })).toEqual({ kind: 'search', url: searchUrl('Cable Crunch') });
    expect(searchUrl(' Cable Crunch ')).toBe('https://www.youtube.com/results?search_query=how%20to%20do%20Cable%20Crunch%20exercise');
  });

  it('formats lengths as m:ss', () => {
    expect(formatLength(120)).toBe('2:00');
    expect(formatLength(65)).toBe('1:05');
    expect(formatLength(38)).toBe('0:38');
  });
});
