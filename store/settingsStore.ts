// ==============================================================================
// TENPO SETTINGS STORE (Zustand + Persist)
// Themes, custom backgrounds, dark overlay slider, Google Fonts, and audio chimes.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ChimeSoundId } from '../lib/audio';
import { TenpoTheme, THEME_PRESETS, getThemeById } from '../lib/backgrounds';

export type AppTheme = 'dark' | 'sepia' | 'paper';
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

export type CustomTimerStyleOption = 'frost' | 'dark' | 'white' | 'amber' | 'velvet' | 'custom';

export const CUSTOM_STYLE_MAP: Record<CustomTimerStyleOption, { textColor: string; textShadow: string; backdropBlur?: boolean }> = {
  frost: {
    textColor: 'rgba(255, 255, 255, 0.45)',
    textShadow: '0 4px 30px rgba(0, 0, 0, 0.95)',
    backdropBlur: true,
  },
  velvet: {
    textColor: '#FBE4D8',
    textShadow: '0 4px 30px rgba(25, 0, 25, 0.95)',
  },
  dark: {
    textColor: '#15223a',
    textShadow: '0 2px 20px rgba(0, 0, 0, 0.5)',
  },
  white: {
    textColor: 'rgba(255, 255, 255, 0.95)',
    textShadow: '0 4px 30px rgba(0, 0, 0, 0.8)',
  },
  amber: {
    textColor: 'rgba(251, 191, 36, 0.85)',
    textShadow: '0 4px 24px rgba(0, 0, 0, 0.8)',
  },
  custom: {
    textColor: '#ffffff',
    textShadow: '0 4px 24px rgba(0, 0, 0, 0.8)',
  },
};

interface SettingsStoreState {
  // Appearance
  theme: AppTheme;
  font: AppFont;
  overlayOpacity: number; // 0.0 to 0.9 (Dark overlay slider)

  // Background / Theme Selection
  selectedPresetId: string;
  customImageUrl: string;
  customYoutubeUrl: string;
  customThemeStyle: CustomTimerStyleOption;
  customTextColor: string;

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
  setCustomTheme: (imageUrl: string, style?: CustomTimerStyleOption, customColor?: string) => void;
  setChimeSound: (chime: ChimeSoundId) => void;
  toggleZenMode: () => void;
  toggleAutoStartBreaks: () => void;
  toggleAutoStartPomodoros: () => void;

  // Theme resolution helper
  getActiveTheme: () => TenpoTheme;
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      font: 'Satoshi',
      overlayOpacity: 0.15,

      selectedPresetId: 'velvet-twilight', // Twilight Velvet theme from user palette
      customImageUrl: '',
      customYoutubeUrl: '',
      customThemeStyle: 'velvet',
      customTextColor: '#ffffff',

      chimeSound: 'singing_bowl',
      zenModeEnabled: true,
      autoStartBreaks: false,
      autoStartPomodoros: false,

      setTheme: (theme) => set({ theme }),
      setFont: (font) => set({ font }),
      setOverlayOpacity: (overlayOpacity) => set({ overlayOpacity }),
      setSelectedPresetId: (selectedPresetId) => {
        const theme = getThemeById(selectedPresetId);
        set({
          selectedPresetId,
          // Set sensible default overlay for theme if switching
          overlayOpacity: theme.overlayDefault ?? 0.15,
        });
      },
      setCustomImageUrl: (customImageUrl) =>
        set({ customImageUrl, selectedPresetId: 'custom-image' }),
      setCustomYoutubeUrl: (customYoutubeUrl) =>
        set({ customYoutubeUrl, selectedPresetId: 'custom-youtube' }),
      setCustomTheme: (imageUrl, style = 'frost', customColor = '#ffffff') =>
        set({
          customImageUrl: imageUrl,
          selectedPresetId: 'custom-image',
          customThemeStyle: style,
          customTextColor: customColor,
        }),
      setChimeSound: (chimeSound) => set({ chimeSound }),
      toggleZenMode: () => set((state) => ({ zenModeEnabled: !state.zenModeEnabled })),
      toggleAutoStartBreaks: () => set((state) => ({ autoStartBreaks: !state.autoStartBreaks })),
      toggleAutoStartPomodoros: () =>
        set((state) => ({ autoStartPomodoros: !state.autoStartPomodoros })),

      getActiveTheme: () => {
        const { selectedPresetId, customImageUrl, customThemeStyle, customTextColor } = get();
        if (selectedPresetId === 'custom-image' && customImageUrl) {
          const styleConfig =
            customThemeStyle === 'custom'
              ? { textColor: customTextColor, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }
              : CUSTOM_STYLE_MAP[customThemeStyle] || CUSTOM_STYLE_MAP.frost;

          return {
            id: 'custom-image',
            name: 'Custom User Theme',
            category: 'custom',
            type: 'image',
            value: customImageUrl,
            thumbnail: customImageUrl,
            overlayDefault: 0.15,
            timerStyle: {
              textColor: styleConfig.textColor,
              textShadow: styleConfig.textShadow,
              backdropBlur: styleConfig.backdropBlur,
            },
          };
        }
        return getThemeById(selectedPresetId);
      },
    }),
    {
      name: 'tenpo_settings_state_v2',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
