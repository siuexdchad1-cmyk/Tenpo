export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  license: string;
  url: string; // Direct audio stream or embed
  type: 'stream' | 'embed_youtube' | 'embed_spotify';
}

export const CURATED_MUSIC_STREAMS: MusicTrack[] = [
  {
    id: 'lofi-girl-stream',
    title: 'Lofi Hip Hop Radio — Beats to Relax/Study to',
    artist: 'Lofi Girl',
    license: 'Creative Commons / Official Stream',
    url: 'https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1&enablejsapi=1',
    type: 'embed_youtube',
  },
  {
    id: 'ambient-chill-synth',
    title: 'Chillhop Radio — Jazzy & Lofi Beats',
    artist: 'Chillhop Music',
    license: 'Chillhop Records Attribution',
    url: 'https://www.youtube.com/embed/5yx6BWlEvq4?autoplay=1&enablejsapi=1',
    type: 'embed_youtube',
  },
  {
    id: 'deep-focus-piano',
    title: 'Peaceful Piano Focus Stream',
    artist: 'Open Source Classical & Ambient Archive',
    license: 'Public Domain / CC0',
    url: 'https://www.youtube.com/embed/4xDzrJKXOOY?autoplay=1&enablejsapi=1',
    type: 'embed_youtube',
  },
];

export function sanitizeEmbedUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // If already a full embed iframe src, preserve it
  if (trimmed.startsWith('https://www.youtube.com/embed/') || trimmed.startsWith('https://open.spotify.com/embed/')) {
    return trimmed;
  }

  // Handle YouTube watch link: https://www.youtube.com/watch?v=VIDEO_ID or youtu.be/VIDEO_ID
  const ytWatchMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytWatchMatch && ytWatchMatch[1]) {
    return `https://www.youtube.com/embed/${ytWatchMatch[1]}?autoplay=1`;
  }

  // Handle Spotify link: https://open.spotify.com/track/... or /playlist/...
  const spotifyMatch = trimmed.match(/open\.spotify\.com\/(track|album|playlist)\/([a-zA-Z0-9]+)/);
  if (spotifyMatch) {
    return `https://open.spotify.com/embed/${spotifyMatch[1]}/${spotifyMatch[2]}?utm_source=generator&theme=0`;
  }

  return null;
}
