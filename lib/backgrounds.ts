export type ThemeCategory = 'solid' | 'scenic' | 'custom';

export interface TimerTypographyStyle {
  textColor: string; // CSS color string or class
  textShadow?: string;
  backdropBlur?: boolean;
  blendMode?: 'normal' | 'overlay' | 'luminosity' | 'soft-light';
  opacity?: number;
}

export interface TenpoTheme {
  id: string;
  name: string;
  category: ThemeCategory;
  type: 'solid' | 'image' | 'video';
  value: string; // Hex color string, image URL, or video URL
  thumbnail?: string;
  overlayDefault: number; // default dark overlay tint (e.g. 0.0 for solid, 0.15 for scenic)
  timerStyle: TimerTypographyStyle;
  badge?: string;
  description?: string;
}

export const THEME_PRESETS: TenpoTheme[] = [
  // 1. DEFAULT SOLID THEMES (Clean, Normal, No Loud Gradients)
  {
    id: 'solid-velvet-plum',
    name: 'Midnight Plum (#190019)',
    category: 'solid',
    type: 'solid',
    value: '#190019',
    overlayDefault: 0.0,
    timerStyle: {
      textColor: '#FBE4D8',
      textShadow: '0 4px 30px rgba(43, 18, 76, 0.85)',
    },
    badge: 'Palette',
    description: 'Deep #190019 velvet plum with ivory numerals',
  },
  {
    id: 'solid-mystic-violet',
    name: 'Royal Twilight (#2B124C)',
    category: 'solid',
    type: 'solid',
    value: '#2B124C',
    overlayDefault: 0.0,
    timerStyle: {
      textColor: '#FBE4D8',
      textShadow: '0 4px 28px rgba(25, 0, 25, 0.8)',
    },
    badge: 'Palette',
    description: 'Deep mystical twilight purple from theme palette',
  },
  {
    id: 'solid-obsidian',
    name: 'Obsidian Black',
    category: 'solid',
    type: 'solid',
    value: '#080a0f',
    overlayDefault: 0.0,
    timerStyle: {
      textColor: 'rgba(255, 255, 255, 0.95)',
      textShadow: '0 4px 30px rgba(0, 0, 0, 0.8)',
    },
    badge: 'Solid',
    description: 'Pure distraction-free deep dark focus',
  },
  {
    id: 'solid-slate',
    name: 'Midnight Slate',
    category: 'solid',
    type: 'solid',
    value: '#10141d',
    overlayDefault: 0.0,
    timerStyle: {
      textColor: 'rgba(226, 232, 240, 0.92)',
      textShadow: '0 4px 24px rgba(0, 0, 0, 0.7)',
    },
    badge: 'Solid',
    description: 'Muted slate-charcoal minimal background',
  },
  {
    id: 'solid-charcoal',
    name: 'Warm Espresso',
    category: 'solid',
    type: 'solid',
    value: '#161413',
    overlayDefault: 0.0,
    timerStyle: {
      textColor: 'rgba(254, 243, 199, 0.9)',
      textShadow: '0 4px 24px rgba(0, 0, 0, 0.7)',
    },
    badge: 'Solid',
    description: 'Cozy dark parchment solid backdrop',
  },

  // 2. SCENIC MOUNTAIN & ATMOSPHERE THEMES
  {
    id: 'velvet-twilight',
    name: 'Velvet Twilight',
    category: 'scenic',
    type: 'image',
    value: '/themes/velvet-twilight.jpg',
    thumbnail: '/themes/velvet-twilight.jpg',
    overlayDefault: 0.05,
    timerStyle: {
      textColor: '#FBE4D8',
      textShadow: '0 4px 30px rgba(25, 0, 25, 0.95)',
    },
    badge: 'Featured',
    description: 'Dusk twilight in deep plum, velvet violet & rose quartz',
  },
  {
    id: 'mount-fuji',
    name: 'Mount Fuji Twilight',
    category: 'scenic',
    type: 'image',
    value: '/themes/mount-fuji.jpg',
    thumbnail: '/themes/mount-fuji.jpg',
    overlayDefault: 0.05,
    timerStyle: {
      textColor: '#15223a', // Deep twilight navy silhouette font
      textShadow: '0 2px 22px rgba(0, 0, 0, 0.45)',
    },
    badge: 'Mountains',
    description: 'Snowy peak & illuminated store at dusk',
  },
  {
    id: 'misty-forest',
    name: 'Misty Pine Forest',
    category: 'scenic',
    type: 'image',
    value: '/themes/misty-forest.jpg',
    thumbnail: '/themes/misty-forest.jpg',
    overlayDefault: 0.05,
    timerStyle: {
      textColor: '#17271e', // Deep moody moss charcoal
      textShadow: '0 2px 22px rgba(0, 0, 0, 0.5)',
    },
    badge: 'Forest',
    description: 'Foggy pine valley with morning mountain mist',
  },
  {
    id: 'monochrome-city',
    name: 'Monochrome City',
    category: 'scenic',
    type: 'image',
    value: '/themes/monochrome-city.jpg',
    thumbnail: '/themes/monochrome-city.jpg',
    overlayDefault: 0.1,
    timerStyle: {
      textColor: 'rgba(255, 255, 255, 0.42)', // Frosted silver glass
      textShadow: '0 4px 30px rgba(0, 0, 0, 0.95)',
      backdropBlur: true,
    },
    badge: 'Skyline',
    description: 'Nocturnal metropolis with glowing high-rises',
  },
  {
    id: 'anime-skyline',
    name: 'City Lights Overlook',
    category: 'scenic',
    type: 'image',
    value: '/themes/anime-skyline.jpg',
    thumbnail: '/themes/anime-skyline.jpg',
    overlayDefault: 0.1,
    timerStyle: {
      textColor: 'rgba(230, 240, 255, 0.42)', // Translucent frosted glass
      textShadow: '0 4px 32px rgba(0, 0, 0, 0.95)',
      backdropBlur: true,
    },
    badge: 'Anime',
    description: 'Balcony overlook above shimmering city lights',
  },
  {
    id: 'alpine-summit',
    name: 'Alpine Snowy Ridge',
    category: 'scenic',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2560&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=60',
    overlayDefault: 0.15,
    timerStyle: {
      textColor: '#192434',
      textShadow: '0 2px 18px rgba(0, 0, 0, 0.5)',
    },
    badge: 'Mountains',
    description: 'Crisp alpine mountain ridge under clear skies',
  },
  {
    id: 'rainy-cafe',
    name: 'Rainy Cafe Window',
    category: 'scenic',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=2560&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=300&q=60',
    overlayDefault: 0.3,
    timerStyle: {
      textColor: 'rgba(255, 245, 230, 0.65)',
      textShadow: '0 4px 28px rgba(0, 0, 0, 0.9)',
    },
    badge: 'Cozy',
    description: 'Quiet coffee shop window with rain droplets',
  },
];

export const DEFAULT_THEME: TenpoTheme = THEME_PRESETS[0];

// Helper to look up a theme by ID with full fallback
export function getThemeById(id: string): TenpoTheme {
  const match = THEME_PRESETS.find((t) => t.id === id);
  if (match) return match;
  // Legacy alias fallbacks
  if (id === 'gradient-obsidian') return THEME_PRESETS[0];
  if (id === 'image-forest-mist') return THEME_PRESETS[4]; // misty forest
  if (id === 'image-rain-cafe') return THEME_PRESETS[8];
  return THEME_PRESETS[0];
}

// Backward-compatibility aliases
export type BackgroundPreset = TenpoTheme;
export const BACKGROUND_PRESETS = THEME_PRESETS;
export const DEFAULT_BACKGROUND = DEFAULT_THEME;
