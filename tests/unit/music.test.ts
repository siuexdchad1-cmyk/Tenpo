import { describe, it, expect } from 'vitest';
import { sanitizeEmbedUrl, CURATED_MUSIC_STREAMS } from '../../lib/music';

describe('Music & Stream Parser - sanitizeEmbedUrl', () => {
  it('converts standard YouTube watch links to embed URLs', () => {
    const input = 'https://www.youtube.com/watch?v=jfKfPfyJRdk';
    const output = sanitizeEmbedUrl(input);
    expect(output).toBe('https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1');
  });

  it('converts youtu.be shortlinks to embed URLs', () => {
    const input = 'https://youtu.be/5yx6BWlEvq4';
    const output = sanitizeEmbedUrl(input);
    expect(output).toBe('https://www.youtube.com/embed/5yx6BWlEvq4?autoplay=1');
  });

  it('converts Spotify track URLs to embed player URLs', () => {
    const input = 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT';
    const output = sanitizeEmbedUrl(input);
    expect(output).toBe(
      'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?utm_source=generator&theme=0'
    );
  });

  it('preserves existing valid embed URLs', () => {
    const embedYt = 'https://www.youtube.com/embed/jfKfPfyJRdk';
    expect(sanitizeEmbedUrl(embedYt)).toBe(embedYt);
  });

  it('returns null for blank or invalid inputs', () => {
    expect(sanitizeEmbedUrl('')).toBeNull();
    expect(sanitizeEmbedUrl('   ')).toBeNull();
    expect(sanitizeEmbedUrl('https://example.com/not-media')).toBeNull();
  });

  it('contains curated free study streams', () => {
    expect(CURATED_MUSIC_STREAMS.length).toBeGreaterThan(0);
    CURATED_MUSIC_STREAMS.forEach((track) => {
      expect(track.id).toBeDefined();
      expect(track.title).toBeDefined();
      expect(track.url).toContain('https://');
      expect(track.license).toBeDefined();
    });
  });
});
