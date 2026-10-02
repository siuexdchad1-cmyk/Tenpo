import type { Metadata, Viewport } from 'next';
import { fontVariables } from './fonts';
import './globals.css';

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
    apple: '/favicon.ico',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Tenpo',
  },
};

export const viewport: Viewport = {
  themeColor: '#090a0f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
