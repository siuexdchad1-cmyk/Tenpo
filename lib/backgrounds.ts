export interface BackgroundPreset {
  id: string;
  name: string;
  type: 'gradient' | 'image' | 'video' | 'youtube';
  value: string; // CSS gradient string, image URL, or video URL
  thumbnail?: string;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  // Aesthetic Gradients
  {
    id: 'gradient-obsidian',
    name: 'Obsidian Void',
    type: 'gradient',
    value: 'linear-gradient(135deg, #090a0f 0%, #121520 50%, #06070a 100%)',
  },
  {
    id: 'gradient-aurora',
    name: 'Nordic Aurora',
    type: 'gradient',
    value: 'linear-gradient(135deg, #051923 0%, #003554 40%, #006494 80%, #0582ca 100%)',
  },
  {
    id: 'gradient-sunset',
    name: 'Kyoto Dusk',
    type: 'gradient',
    value: 'linear-gradient(135deg, #2b1055 0%, #7597de 100%)',
  },
  {
    id: 'gradient-cyberpunk',
    name: 'Neon Solitude',
    type: 'gradient',
    value: 'radial-gradient(ellipse at bottom, #1b2735 0%, #090a0f 100%)',
  },
  {
    id: 'gradient-sepia',
    name: 'Parchment Warmth',
    type: 'gradient',
    value: 'linear-gradient(135deg, #2c2523 0%, #1f1a18 100%)',
  },

  // High Quality Curated Aesthetic Photography (Unsplash CDN)
  {
    id: 'image-rain-cafe',
    name: 'Rainy Cafe Window',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=2560&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=300&q=60',
  },
  {
    id: 'image-tokyo-night',
    name: 'Tokyo Alley Night',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=2560&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=300&q=60',
  },
  {
    id: 'image-alpine-library',
    name: 'Monastery Library',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1507842229458-57790b4119da?auto=format&fit=crop&w=2560&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1507842229458-57790b4119da?auto=format&fit=crop&w=300&q=60',
  },
  {
    id: 'image-forest-mist',
    name: 'Misty Pine Forest',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2560&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=300&q=60',
  },
  {
    id: 'image-starry-sky',
    name: 'Alpine Observatory',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=2560&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=300&q=60',
  },

  // Ambient Video Loops
  {
    id: 'video-lofi-room',
    name: 'Cosy Rain Window (Video)',
    type: 'video',
    value: 'https://assets.mixkit.co/videos/preview/mixkit-rain-falling-on-the-water-of-a-lake-seen-up-18312-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=300&q=60',
  },
];

export const DEFAULT_BACKGROUND: BackgroundPreset = BACKGROUND_PRESETS[0];
