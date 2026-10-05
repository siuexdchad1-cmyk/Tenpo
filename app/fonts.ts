import localFont from 'next/font/local';
import {
  Outfit,
  Inter,
  Space_Grotesk,
  JetBrains_Mono,
  Lexend,
  Playfair_Display,
  Poppins,
  Bebas_Neue,
} from 'next/font/google';

/**
 * Local variable font setup for Satoshi (Fontshare)
 * Supports full 300–900 weight range with normal & italic styles.
 */
export const satoshi = localFont({
  src: [
    { path: '../public/fonts/satoshi/Satoshi-Variable.woff2', style: 'normal' },
    { path: '../public/fonts/satoshi/Satoshi-VariableItalic.woff2', style: 'italic' },
  ],
  variable: '--font-satoshi',
  display: 'swap',
});

export const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
  display: 'swap',
});

export const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
});

export const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '900'],
  variable: '--font-poppins',
  display: 'swap',
});

export const fontVariables = [
  satoshi.variable,
  bebasNeue.variable,
  outfit.variable,
  inter.variable,
  spaceGrotesk.variable,
  jetbrainsMono.variable,
  lexend.variable,
  playfairDisplay.variable,
  poppins.variable,
].join(' ');

export type AppFont =
  | 'Satoshi'
  | 'Bebas Neue'
  | 'Outfit'
  | 'Inter'
  | 'Space Grotesk'
  | 'JetBrains Mono'
  | 'Lexend'
  | 'Playfair Display'
  | 'Poppins';

export interface FontOption {
  id: AppFont;
  name: string;
  variable: string;
  isLocal?: boolean;
}

export const APP_FONTS: FontOption[] = [
  { id: 'Satoshi', name: 'Satoshi (Variable)', variable: 'var(--font-satoshi)', isLocal: true },
  { id: 'Bebas Neue', name: 'Bebas Neue (Lockscreen)', variable: 'var(--font-bebas)' },
  { id: 'Outfit', name: 'Outfit (Modern)', variable: 'var(--font-outfit)' },
  { id: 'Inter', name: 'Inter (Clean)', variable: 'var(--font-inter)' },
  { id: 'Space Grotesk', name: 'Space Grotesk (Tech)', variable: 'var(--font-space-grotesk)' },
  { id: 'JetBrains Mono', name: 'JetBrains Mono (Code)', variable: 'var(--font-jetbrains-mono)' },
  { id: 'Lexend', name: 'Lexend (Readable)', variable: 'var(--font-lexend)' },
  { id: 'Playfair Display', name: 'Playfair (Editorial)', variable: 'var(--font-playfair)' },
  { id: 'Poppins', name: 'Poppins (Geometric)', variable: 'var(--font-poppins)' },
];

export const FONT_VARIABLE_MAP: Record<AppFont, string> = {
  Satoshi: 'var(--font-satoshi)',
  'Bebas Neue': 'var(--font-bebas)',
  Outfit: 'var(--font-outfit)',
  Inter: 'var(--font-inter)',
  'Space Grotesk': 'var(--font-space-grotesk)',
  'JetBrains Mono': 'var(--font-jetbrains-mono)',
  Lexend: 'var(--font-lexend)',
  'Playfair Display': 'var(--font-playfair)',
  Poppins: 'var(--font-poppins)',
};
