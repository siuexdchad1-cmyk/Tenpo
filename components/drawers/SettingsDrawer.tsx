'use client';

import React from 'react';
import { Drawer } from '../ui/Drawer';
import { Slider } from '../ui/Slider';
import { useSettingsStore, AppTheme, AppFont } from '../../store/settingsStore';
import { useTimerStore } from '../../store/timerStore';
import { useRankStore } from '../../store/rankStore';
import { useSubscriptionStore, PRICING_CONFIG } from '../../store/subscriptionStore';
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
  Sparkles,
  Zap,
  ShieldCheck,
  User,
  Database,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGoalPlanner?: () => void;
  onOpenUpgrade?: () => void;
  onOpenThemes?: () => void;
  onOpenAuth?: () => void;
}

const FONTS: { id: AppFont; name: string }[] = [
  { id: 'Satoshi', name: 'Satoshi (Variable)' },
  { id: 'Bebas Neue', name: 'Bebas Neue (Lockscreen)' },
  { id: 'Outfit', name: 'Outfit (Modern)' },
  { id: 'Inter', name: 'Inter (Clean)' },
  { id: 'Space Grotesk', name: 'Space Grotesk (Tech)' },
  { id: 'JetBrains Mono', name: 'JetBrains Mono (Code)' },
  { id: 'Lexend', name: 'Lexend (Readable)' },
  { id: 'Playfair Display', name: 'Playfair (Editorial)' },
  { id: 'Poppins', name: 'Poppins (Geometric)' },
];

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  onOpenGoalPlanner,
  onOpenUpgrade,
  onOpenThemes,
  onOpenAuth,
}) => {
  const { user } = useAuthStore();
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
  const { isPro, toggleDevPro } = useSubscriptionStore();

  const handleLaunchAI = () => {
    onClose();
    if (isPro) {
      if (onOpenGoalPlanner) onOpenGoalPlanner();
    } else {
      if (onOpenUpgrade) onOpenUpgrade();
      else if (onOpenGoalPlanner) onOpenGoalPlanner();
    }
  };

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
      <div className="flex flex-col gap-6 text-foreground">
        {/* 0. Account & Cloud Data Hub Tile */}
        {onOpenAuth && (
          <div className="p-3.5 rounded-2xl bg-card/60 border border-border flex items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/20 text-primary border border-primary/30 flex items-center justify-center font-bold text-xs shrink-0">
                {user ? user.displayName.charAt(0).toUpperCase() : <User size={16} />}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-foreground">
                  {user ? user.displayName : 'Local Guest Account'}
                </span>
                <span className="text-[10px] text-foreground/50 font-mono">
                  {user ? (user.isCloudSynced ? 'Cloud Synced' : 'Local Workspace') : 'Sign in to sync & isolate profiles'}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-hover active:scale-95 text-primary-foreground text-xs font-semibold shadow-sm transition-all"
            >
              {user ? 'Manage' : 'Sign In'}
            </button>
          </div>
        )}

        {/* 1. Tenpo Pro & AI Assistant (Secondary Entry Location) */}
        <div className="p-4 rounded-2xl bg-primary/10 border border-primary/25 flex flex-col gap-3 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-primary" />
              <span className="text-xs font-bold text-foreground">Tenpo Pro & AI Assistant</span>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isPro
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-white/10 text-foreground/60'
              }`}
            >
              {isPro ? 'PRO ACTIVE' : 'FREE TIER'}
            </span>
          </div>

          <p className="text-xs text-foreground/70 leading-relaxed">
            Gemini-powered study syllabus generation and seamless multi-device cloud sync.
            Timer, ranks, sounds, and stats remain 100% free forever.
          </p>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-primary/20">
            <button
              onClick={handleLaunchAI}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-hover active:scale-[0.96] text-primary-foreground text-xs font-semibold shadow-md transition-all"
            >
              <Sparkles size={13} />
              <span>Plan with AI</span>
            </button>

            <button
              onClick={toggleDevPro}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.96] text-foreground/70 hover:text-foreground text-[11px] font-medium transition-all"
              title="Toggle dev flag to test Pro vs Free paywall"
            >
              <Zap size={12} className="text-amber-400" />
              <span>[Dev] {isPro ? 'Deactivate Pro' : 'Activate Pro'}</span>
            </button>
          </div>
        </div>

        {/* 2. Focus Mode Presets */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
            <Clock size={15} className="text-primary" />
            <span>Focus Mode Presets</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {Object.values(TIMER_PRESETS).map((p) => {
              const isSelected = timerPresetId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => applyPreset(p.id)}
                  className={`p-3 rounded-2xl border text-left flex flex-col active:scale-[0.96] transition-[transform,background-color,border-color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSelected
                      ? 'bg-primary/20 border-primary text-foreground font-medium shadow-md'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/20 text-foreground/70'
                  }`}
                >
                  <span className="text-xs font-medium">{p.name}</span>
                  <span className="text-[10px] text-foreground/40 mt-1 font-light tabular-nums">
                    {p.focusMin}m focus session
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Daily Study Goal (Rank RP calibration) */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-3 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground/90">Daily Goal Target (+10 RP bonus)</span>
            <span className="text-xs font-mono text-primary font-bold tabular-nums">
              {dailyGoalMinutes} min/day
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[30, 60, 90, 120].map((mins) => (
              <button
                key={mins}
                onClick={() => setDailyGoalMinutes(mins)}
                className={`py-2 rounded-xl text-xs font-medium border active:scale-[0.96] transition-[transform,background-color,border-color,color] duration-150 ease-spring tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  dailyGoalMinutes === mins
                    ? 'bg-primary text-primary-foreground border-primary/50 shadow-md font-bold'
                    : 'bg-white/5 border-white/10 text-foreground/60 hover:text-foreground'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>

        {/* 4. Dark Overlay Slider */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-2.5 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders size={15} className="text-primary" />
              <span className="text-xs font-bold text-foreground/90">Wallpaper Dimmer (Overlay)</span>
            </div>
            <span className="text-xs font-mono text-foreground/60 tabular-nums">
              {Math.round(overlayOpacity * 100)}%
            </span>
          </div>
          <Slider
            min={0}
            max={0.9}
            step={0.05}
            value={overlayOpacity}
            onChange={(val) => setOverlayOpacity(val)}
            ariaLabel="Wallpaper Dimmer"
          />
        </div>

        {/* 5. Theme & Wallpaper Studio */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
              <ImageIcon size={15} className="text-primary" />
              <span>Wallpapers & Themes</span>
            </div>
            {onOpenThemes && (
              <button
                onClick={() => {
                  onClose();
                  onOpenThemes();
                }}
                className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Theme Studio →</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
            {BACKGROUND_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`relative p-2.5 rounded-2xl border text-left flex items-center justify-between transition-[transform,border-color,box-shadow] duration-150 ease-spring active:scale-[0.96] overflow-hidden ${
                    isSelected
                      ? 'border-primary shadow-lg ring-1 ring-primary'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                  style={{
                    background:
                      preset.type === 'solid'
                        ? preset.value
                        : `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url(${
                            preset.thumbnail || preset.value
                          }) center/cover`,
                  }}
                >
                  <span className="text-xs font-medium text-white drop-shadow-md z-10 truncate">
                    {preset.name}
                  </span>
                  {isSelected && (
                    <span className="p-1 rounded-full bg-primary text-primary-foreground z-10 shrink-0">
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
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-[border-color,box-shadow] duration-150"
            />
          </div>
        </div>

        {/* 6. Typography Font Picker */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
            <Type size={15} className="text-primary" />
            <span>Typography</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {FONTS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFont(f.id)}
                className={`p-2.5 rounded-xl border text-left text-xs transition-[transform,background-color,border-color,color] duration-150 ease-spring active:scale-[0.96] ${
                  font === f.id
                    ? 'bg-primary/20 border-primary/40 text-primary font-medium ring-1 ring-primary/20'
                    : 'bg-white/[0.03] border-white/10 text-foreground/60 hover:text-foreground font-medium'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* 7. End-of-Session Chimes (Synthesized) */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
            <BellRing size={15} className="text-primary" />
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
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-[background-color,border-color,color] duration-150 ease-spring ${
                  chimeSound === chime.id
                    ? 'bg-primary/20 border-primary/40 text-primary font-medium ring-1 ring-primary/20'
                    : 'bg-white/[0.03] border-white/10 text-foreground/60 hover:text-foreground'
                }`}
              >
                <button
                  onClick={() => setChimeSound(chime.id)}
                  className="flex-1 text-left py-0.5 font-medium active:scale-[0.98] transition-transform duration-150 ease-spring truncate pr-1"
                >
                  {chime.label}
                </button>
                <button
                  onClick={() => testChime(chime.id)}
                  className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-foreground/70 hover:text-foreground active:scale-[0.96] transition-[transform,background-color] duration-150 ease-spring min-w-[28px] min-h-[28px] flex items-center justify-center"
                  title="Test chime sound"
                >
                  <Play size={11} className="fill-current" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 8. Zen Mode Toggle */}
        <div className="p-4 rounded-2xl bg-card/40 border border-border flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-foreground/90">Zen Inactivity Fade</span>
            <span className="text-[10px] text-foreground/40 font-light">
              Fade all UI except the timer after 4s of mouse inactivity
            </span>
          </div>
          <button
            onClick={toggleZenMode}
            aria-label="Toggle Zen Inactivity Fade"
            className={`w-11 h-6 rounded-full transition-[background-color,transform] duration-200 ease-spring relative active:scale-[0.96] min-h-[24px] ${
              zenModeEnabled ? 'bg-primary' : 'bg-white/20'
            }`}
          >
            <span
              className={`absolute top-1 left-1 bg-background w-4 h-4 rounded-full transition-transform duration-200 ease-spring ${
                zenModeEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </Drawer>
  );
};
