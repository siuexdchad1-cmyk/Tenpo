// ==============================================================================
// TENPO SETTINGS STORE (Zustand + Persist)
// Themes, custom backgrounds, dark overlay slider, Google Fonts, and audio chimes.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ChimeSoundId } from '../lib/audio';

export type AppTheme = 'dark' | 'sepia' | 'paper';
export type AppFont =
  | 'Satoshi'
  | 'Outfit'
  | 'Inter'
  | 'Space Grotesk'
  | 'JetBrains Mono'
  | 'Lexend'
  | 'Playfair Display'
  | 'Poppins';

interface SettingsStoreState {
  // Appearance
  theme: AppTheme;
  font: AppFont;
  overlayOpacity: number; // 0.0 to 0.9 (Dark overlay slider)

  // Background Selection
  selectedPresetId: string;
  customImageUrl: string;
  customYoutubeUrl: string;

  // Sound & Timer Bells
  chimeSound: ChimeSoundId;
  zenModeEnabled: boolean;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;

  // Actions
  setTheme: (theme: AppTheme) => void;
  setFont: (font: AppFont) => void;
  setOverlayOpacity: (opacity: number) => void;
  setSelectedPresetId: (id: string) => void;
  setCustomImageUrl: (url: string) => void;
  setCustomYoutubeUrl: (url: string) => void;
  setChimeSound: (chime: ChimeSoundId) => void;
  toggleZenMode: () => void;
  toggleAutoStartBreaks: () => void;
  toggleAutoStartPomodoros: () => void;
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set) => ({
      theme: 'dark',
      font: 'Satoshi',
      overlayOpacity: 0.55,

      selectedPresetId: 'gradient-obsidian',
      customImageUrl: '',
      customYoutubeUrl: '',

      chimeSound: 'singing_bowl',
      zenModeEnabled: true,
      autoStartBreaks: false,
      autoStartPomodoros: false,

      setTheme: (theme) => set({ theme }),
      setFont: (font) => set({ font }),
      setOverlayOpacity: (overlayOpacity) => set({ overlayOpacity }),
      setSelectedPresetId: (selectedPresetId) => set({ selectedPresetId }),
      setCustomImageUrl: (customImageUrl) => set({ customImageUrl, selectedPresetId: 'custom-image' }),
      setCustomYoutubeUrl: (customYoutubeUrl) => set({ customYoutubeUrl, selectedPresetId: 'custom-youtube' }),
      setChimeSound: (chimeSound) => set({ chimeSound }),
      toggleZenMode: () => set((state) => ({ zenModeEnabled: !state.zenModeEnabled })),
      toggleAutoStartBreaks: () => set((state) => ({ autoStartBreaks: !state.autoStartBreaks })),
      toggleAutoStartPomodoros: () => set((state) => ({ autoStartPomodoros: !state.autoStartPomodoros })),
    }),
    {
      name: 'tenpo_settings_state_v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
