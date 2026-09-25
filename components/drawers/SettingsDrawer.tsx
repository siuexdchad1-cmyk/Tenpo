'use client';

import React from 'react';
import { Drawer } from '../ui/Drawer';
import { useSettingsStore, AppTheme, AppFont } from '../../store/settingsStore';
import { useTimerStore } from '../../store/timerStore';
import { useRankStore } from '../../store/rankStore';
import { BACKGROUND_PRESETS } from '../../lib/backgrounds';
import { TIMER_PRESETS } from '../../lib/timer';
import { audioManager, ChimeSoundId } from '../../lib/audio';
import {
  Palette,
  Volume2,
  Clock,
  Type,
  Sliders,
  Image as ImageIcon,
  Check,
  BellRing,
  Play,
} from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const FONTS: { id: AppFont; name: string }[] = [
  { id: 'Outfit', name: 'Outfit (Modern)' },
  { id: 'Inter', name: 'Inter (Clean)' },
  { id: 'Space Grotesk', name: 'Space Grotesk (Tech)' },
  { id: 'JetBrains Mono', name: 'JetBrains Mono (Code)' },
  { id: 'Lexend', name: 'Lexend (Readable)' },
  { id: 'Playfair Display', name: 'Playfair (Editorial)' },
  { id: 'Poppins', name: 'Poppins (Geometric)' },
];

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({ isOpen, onClose }) => {
  const {
    theme,
    font,
    overlayOpacity,
    selectedPresetId,
    customImageUrl,
    customYoutubeUrl,
    chimeSound,
    zenModeEnabled,
    setTheme,
    setFont,
    setOverlayOpacity,
    setSelectedPresetId,
    setCustomImageUrl,
    setCustomYoutubeUrl,
    setChimeSound,
    toggleZenMode,
  } = useSettingsStore();

  const { selectedPresetId: timerPresetId, applyPreset } = useTimerStore();
  const { dailyGoalMinutes, setDailyGoalMinutes } = useRankStore();

  const testChime = (chime: ChimeSoundId) => {
    audioManager.initOnGesture();
    audioManager.playChime(chime, () => {
      // Visual flash preview
      const el = document.body;
      el.style.transition = 'filter 0.1s ease';
      el.style.filter = 'brightness(1.5)';
      setTimeout(() => {
        el.style.filter = 'brightness(1)';
      }, 150);
    });
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Settings & Appearance" side="right" width="max-w-md">
      <div className="flex flex-col gap-6 text-white">
        {/* 1. Timer Presets */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
            <Clock size={15} className="text-indigo-400" />
            <span>Pacing & Timer Presets</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {Object.values(TIMER_PRESETS).map((p) => {
              const isSelected = timerPresetId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => applyPreset(p.id)}
                  className={`p-3 rounded-2xl border text-left flex flex-col transition-all ${
                    isSelected
                      ? 'bg-indigo-600/20 border-indigo-400 text-white font-medium shadow-md'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/20 text-white/70'
                  }`}
                >
                  <span className="text-xs font-semibold">{p.name}</span>
                  <span className="text-[10px] text-white/40 mt-1">
                    {p.focusMin}m focus • {p.shortBreakMin}m break
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Daily Study Goal (Rank RP calibration) */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/90">Daily Goal Target</span>
            <span className="text-xs font-mono text-indigo-300 font-semibold">
              {dailyGoalMinutes} min/day
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[30, 60, 90, 120].map((mins) => (
              <button
                key={mins}
                onClick={() => setDailyGoalMinutes(mins)}
                className={`py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  dailyGoalMinutes === mins
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>

        {/* 3. Dark Overlay Slider */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders size={15} className="text-indigo-400" />
              <span className="text-xs font-semibold text-white/90">Dark Overlay Tint</span>
            </div>
            <span className="text-xs font-mono text-white/60">
              {Math.round(overlayOpacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="0.9"
            step="0.05"
            value={overlayOpacity}
            onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
            className="w-full accent-indigo-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* 4. Background Presets */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
            <ImageIcon size={15} className="text-indigo-400" />
            <span>Background Scenery</span>
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {BACKGROUND_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`relative p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all overflow-hidden ${
                    isSelected
                      ? 'border-indigo-400 shadow-lg ring-1 ring-indigo-400'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                  style={{
                    background:
                      preset.type === 'gradient'
                        ? preset.value
                        : `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${
                            preset.thumbnail || preset.value
                          }) center/cover`,
                  }}
                >
                  <span className="text-xs font-medium text-white drop-shadow-md z-10 truncate">
                    {preset.name}
                  </span>
                  {isSelected && (
                    <span className="p-1 rounded-full bg-indigo-500 text-white z-10 shrink-0">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Image URL */}
          <div className="flex items-center gap-2 mt-1">
            <input
              type="text"
              placeholder="Custom image URL (https://...)"
              value={customImageUrl}
              onChange={(e) => setCustomImageUrl(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        {/* 5. Typography Font Picker */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
            <Type size={15} className="text-indigo-400" />
            <span>Typography</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {FONTS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFont(f.id)}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  font === f.id
                    ? 'bg-indigo-600/20 border-indigo-400 text-white font-medium'
                    : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* 6. End-of-Session Chimes (Synthesized) */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
            <BellRing size={15} className="text-indigo-400" />
            <span>Session Completion Chime</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'singing_bowl', label: 'Singing Bowl' },
                { id: 'wooden_block', label: 'Wooden Block' },
                { id: 'gentle_bell', label: 'Gentle Bell' },
                { id: 'silent_flash', label: 'Silent Flash' },
              ] as { id: ChimeSoundId; label: string }[]
            ).map((chime) => (
              <div
                key={chime.id}
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                  chimeSound === chime.id
                    ? 'bg-indigo-600/20 border-indigo-400 text-white font-medium'
                    : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                }`}
              >
                <button
                  onClick={() => setChimeSound(chime.id)}
                  className="flex-1 text-left"
                >
                  {chime.label}
                </button>
                <button
                  onClick={() => testChime(chime.id)}
                  className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white/70 hover:text-white"
                  title="Test chime sound"
                >
                  <Play size={11} className="fill-current" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 7. Zen Mode Toggle */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-white/90">Zen Inactivity Fade</span>
            <span className="text-[10px] text-white/40">
              Fade all UI except the timer after 4s of mouse inactivity
            </span>
          </div>
          <button
            onClick={toggleZenMode}
            className={`w-11 h-6 rounded-full transition-colors relative ${
              zenModeEnabled ? 'bg-indigo-600' : 'bg-white/20'
            }`}
          >
            <span
              className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                zenModeEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </Drawer>
  );
};
