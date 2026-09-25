import type { Metadata, Viewport } from 'next';
import { Outfit, Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Tenpo — Deep Study & Flow Sanctuary',
  description:
    'An aesthetic local-first study app featuring Pomodoro & Flow timers, procedural ambient soundscapes, Valorant-style consistency rankings, and Gemini AI syllabus roadmaps.',
  keywords: [
    'Pomodoro',
    'Study Timer',
    'Deep Work',
    'Ambient Sounds',
    'Focus',
    'Valorant Rank System',
    'AI Study Plan',
  ],
  authors: [{ name: 'Tenpo Team' }],
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  themeColor: '#090a0f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
