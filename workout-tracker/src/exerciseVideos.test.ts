import { describe, expect, it } from 'vitest';
import { defaultExerciseId } from './db';
import { EXTRA_GUIDES, GUIDES } from './exerciseGuide';
import { embedUrl, formatLength, searchUrl, thumbnailUrl, VIDEOS, videoFor, youtubeId } from './exerciseVideos';

describe('exercise videos', () => {
  it('has a short video for every guide', () => {
    const guides = [...Object.keys(GUIDES), ...Object.keys(EXTRA_GUIDES)].sort();
    expect(Object.keys(VIDEOS).sort()).toEqual(guides);
    const ids = new Set<string>();
    for (const [name, v] of Object.entries(VIDEOS)) {
      expect(v.id, name).toMatch(/^[A-Za-z0-9_-]{11}$/);
      if (v.seconds !== undefined) {
        expect(v.seconds, name).toBeGreaterThan(0);
        expect(v.seconds, name).toBeLessThanOrEqual(180);
      }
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
      youtubeId: VIDEOS.Squat.id,
      video: VIDEOS.Squat,
    });
    expect(videoFor({ ...squat, videoUrl: 'https://youtu.be/abcdefghijk' })).toEqual({
      kind: 'own',
      url: 'https://youtu.be/abcdefghijk',
      youtubeId: 'abcdefghijk',
    });
    expect(videoFor({ ...squat, videoUrl: 'https://vimeo.com/123' })).toEqual({ kind: 'own', url: 'https://vimeo.com/123' });
    expect(videoFor({ id: 'x', name: 'farmers carry' }).kind).toBe('built-in');
    expect(videoFor({ id: 'x', name: 'Cable Crunch' })).toEqual({ kind: 'search', url: searchUrl('Cable Crunch') });
    expect(searchUrl(' Cable Crunch ')).toBe('https://www.youtube.com/results?search_query=how%20to%20do%20Cable%20Crunch%20exercise');
  });

  it('finds the video id in any kind of YouTube link', () => {
    const id = 'aOzrA4FgnM0';
    for (const url of [
      `https://www.youtube.com/watch?v=${id}`,
      `https://m.youtube.com/watch?v=${id}&t=30s`,
      `https://youtube.com/watch?feature=share&v=${id}`,
      `https://youtu.be/${id}?si=xyz`,
      `https://www.youtube.com/shorts/${id}`,
      `https://www.youtube.com/embed/${id}`,
      `https://www.youtube-nocookie.com/embed/${id}`,
      `https://www.youtube.com/live/${id}`,
    ]) {
      expect(youtubeId(url), url).toBe(id);
    }
    for (const url of ['https://vimeo.com/123', 'https://www.youtube.com/results?search_query=squat', 'https://youtu.be/short', 'nope']) {
      expect(youtubeId(url), url).toBeUndefined();
    }
  });

  it('plays in the privacy-enhanced embed, inline and looping', () => {
    const url = new URL(embedUrl('aOzrA4FgnM0'));
    expect(url.origin).toBe('https://www.youtube-nocookie.com');
    expect(url.pathname).toBe('/embed/aOzrA4FgnM0');
    expect(url.searchParams.get('playsinline')).toBe('1');
    expect(url.searchParams.get('loop')).toBe('1');
    expect(url.searchParams.get('playlist')).toBe('aOzrA4FgnM0');
    expect(thumbnailUrl('aOzrA4FgnM0')).toBe('https://i.ytimg.com/vi/aOzrA4FgnM0/hqdefault.jpg');
  });

  it('formats lengths as m:ss', () => {
    expect(formatLength(120)).toBe('2:00');
    expect(formatLength(65)).toBe('1:05');
    expect(formatLength(38)).toBe('0:38');
  });
});
