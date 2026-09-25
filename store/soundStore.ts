// ==============================================================================
// TENPO SOUND MIXER STORE (Zustand + Persist)
// Controls synthesized Web Audio tracks, master volume, and background music player.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { audioManager, AmbientTrackId } from '../lib/audio';
import { CURATED_MUSIC_STREAMS, MusicTrack, sanitizeEmbedUrl } from '../lib/music';

interface SoundStoreState {
  masterVolume: number; // 0.0 to 1.0
  isMuted: boolean;
  trackVolumes: Record<AmbientTrackId, number>;

  // Music Player
  isMusicPanelOpen: boolean;
  activeMusicTrack: MusicTrack | null;
  customMusicUrl: string;

  // Actions
  setMasterVolume: (vol: number) => void;
  toggleMuteAll: () => void;
  setTrackVolume: (track: AmbientTrackId, vol: number) => void;
  toggleMusicPanel: () => void;
  setActiveMusicTrack: (track: MusicTrack | null) => void;
  setCustomMusicUrl: (url: string) => void;
  applyCustomMusicUrl: () => void;
}

export const useSoundStore = create<SoundStoreState>()(
  persist(
    (set, get) => ({
      masterVolume: 0.7,
      isMuted: false,
      trackVolumes: {
        brown_noise: 0,
        white_noise: 0,
        rain: 0.4, // Subtle rain on first load
        fireplace: 0,
        coffee_shop: 0,
        night_forest: 0,
      },

      isMusicPanelOpen: false,
      activeMusicTrack: null,
      customMusicUrl: '',

      setMasterVolume: (vol) => {
        set({ masterVolume: vol });
        audioManager.setMasterVolume(vol);
      },

      toggleMuteAll: () => {
        const next = !get().isMuted;
        set({ isMuted: next });
        audioManager.setMuteAll(next);
      },

      setTrackVolume: (track, vol) => {
        set((state) => ({
          trackVolumes: {
            ...state.trackVolumes,
            [track]: vol,
          },
        }));
        audioManager.setTrackVolume(track, vol);
      },

      toggleMusicPanel: () => set((state) => ({ isMusicPanelOpen: !state.isMusicPanelOpen })),

      setActiveMusicTrack: (activeMusicTrack) => set({ activeMusicTrack }),

      setCustomMusicUrl: (customMusicUrl) => set({ customMusicUrl }),

      applyCustomMusicUrl: () => {
        const { customMusicUrl } = get();
        const sanitized = sanitizeEmbedUrl(customMusicUrl);
        if (sanitized) {
          const customTrack: MusicTrack = {
            id: `custom_${Date.now()}`,
            title: 'Custom Audio Stream',
            artist: 'User Stream',
            license: 'External Media Embed',
            url: sanitized,
            type: sanitized.includes('spotify') ? 'embed_spotify' : 'embed_youtube',
          };
          set({ activeMusicTrack: customTrack, customMusicUrl: '' });
        }
      },
    }),
    {
      name: 'tenpo_sounds_state_v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        masterVolume: state.masterVolume,
        isMuted: state.isMuted,
        trackVolumes: state.trackVolumes,
      }),
    }
  )
);
