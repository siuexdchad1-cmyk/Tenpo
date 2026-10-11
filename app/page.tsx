'use client';

import React, { useEffect, useState, useRef } from 'react';
import { BackgroundLayer } from '@/components/BackgroundLayer';
import { TimerDisplay } from '@/components/TimerDisplay';
import { TimerControls } from '@/components/TimerControls';
import { BottomNav } from '@/components/BottomNav';
import { ZenOverlay } from '@/components/ZenOverlay';
import { AestheticWidgets } from '@/components/AestheticWidgets';

// Drawers
import { TodoDrawer } from '@/components/drawers/TodoDrawer';
import { SoundMixerDrawer } from '@/components/drawers/SoundMixerDrawer';
import { BrainDumpDrawer } from '@/components/drawers/BrainDumpDrawer';
import { SettingsDrawer } from '@/components/drawers/SettingsDrawer';

// Modals
import { RankModal } from '@/components/modals/RankModal';
import { StatsModal } from '@/components/modals/StatsModal';
import { AuthModal } from '@/components/modals/AuthModal';
import { GoalPlanModal } from '@/components/modals/GoalPlanModal';
import { UpgradeModal } from '@/components/modals/UpgradeModal';
import { ThemeSelectorModal } from '@/components/modals/ThemeSelectorModal';
import { useSubscriptionStore } from '@/store/subscriptionStore';

// Stores & Audio
import { useTimerStore } from '@/store/timerStore';
import { useTaskStore } from '@/store/taskStore';
import { useRankStore } from '@/store/rankStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { audioManager } from '@/lib/audio';
import { FONT_VARIABLE_MAP } from '@/app/fonts';

import {
  Image as ImageIcon,
  Moon,
  Sparkles,
  Palette,
} from 'lucide-react';
import { THEME_PRESETS } from '@/lib/backgrounds';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Late night focus';
}

export default function Home() {
  // Timer State
  const {
    isRunning,
    phase,
    mode,
    tick,
    toggleTimer,
    resetTimer,
    completeCurrentSession,
    activeTaskId,
    completedSessionSignal,
    rehydrateTimer,
    pushSessionToDb,
  } = useTimerStore();

  const { incrementTaskPomodoro } = useTaskStore();
  const { initRankOnOpen, recordSessionDuration } = useRankStore();
  const {
    chimeSound,
    theme,
    font,
    selectedPresetId,
    setSelectedPresetId,
    overlayOpacity,
    setOverlayOpacity,
    getActiveTheme,
  } = useSettingsStore();
  const {
    user,
    initAuth,
    authModalOpen: globalAuthOpen,
    setAuthModalOpen: setGlobalAuthOpen,
  } = useAuthStore();

  // Drawers and Modals visibility state
  const [todoOpen, setTodoOpen] = useState(false);
  const [soundsOpen, setSoundsOpen] = useState(false);
  const [brainDumpOpen, setBrainDumpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);

  const [rankModalOpen, setRankModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [goalPlanOpen, setGoalPlanOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Top-bar greeting state
  const [greeting, setGreeting] = useState('Good focus');

  // Reference for completed session signal to only trigger chime on actual timer completion
  const prevSignalRef = useRef(completedSessionSignal);

  // Initialize Auth & Rank on startup + Greeting, then rehydrate timer
  useEffect(() => {
    initAuth();
    initRankOnOpen();
    setGreeting(getTimeGreeting());
    // Correct timer state after a page refresh (timestamp-delta correction)
    rehydrateTimer();
  }, [initAuth, initRankOnOpen, rehydrateTimer]);

  const cycleBackground = () => {
    const currentIndex = THEME_PRESETS.findIndex((p) => p.id === selectedPresetId);
    const nextIndex = (currentIndex + 1) % THEME_PRESETS.length;
    setSelectedPresetId(THEME_PRESETS[nextIndex].id);
  };

  const cycleOverlayTint = () => {
    const steps = [0.0, 0.15, 0.35, 0.55, 0.75];
    const nextStep = steps.find((s) => s > overlayOpacity + 0.05) ?? steps[0];
    setOverlayOpacity(nextStep);
  };

  const activeThemeObj = getActiveTheme();
  const themeName = activeThemeObj?.name || 'Theme';

  // Apply theme and font attributes to body & document root
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    document.body.setAttribute('data-font', font);

    const fontVar = FONT_VARIABLE_MAP[font] || 'var(--font-satoshi)';
    document.documentElement.style.setProperty('--font-current', fontVar);
    document.body.style.fontFamily = `${fontVar}, var(--font-satoshi), sans-serif`;
    document.body.className = 'font-sans antialiased';
  }, [theme, font]);

  // High-precision visibility-corrected timer loop
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      tick();
    }, 250);

    // Correct timer immediately when returning to tab from background
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isRunning, tick]);

  // Watch for actual session completion (Timer reached 0:00 and session completed)
  useEffect(() => {
    if (completedSessionSignal > prevSignalRef.current) {
      prevSignalRef.current = completedSessionSignal;

      // 1. Synthesize chime sound on actual session completion
      audioManager.playChime(chimeSound, () => {
        const body = document.body;
        body.style.filter = 'brightness(1.4)';
        setTimeout(() => (body.style.filter = 'brightness(1)'), 150);
      });

      // 2. Increment active task pomodoro
      if (activeTaskId) {
        incrementTaskPomodoro(activeTaskId);
      }

      // 3. Record session for rank progression
      const currentSeconds = useTimerStore.getState().focusMinutes * 60;
      recordSessionDuration(currentSeconds);

      // 4. Immediately push the latest completed session to Supabase (no waiting for sync)
      if (user?.id) {
        const latestSession = useTimerStore.getState().sessions[0];
        if (latestSession) {
          pushSessionToDb(latestSession, user.id);
        }
      }
    }
  }, [completedSessionSignal, chimeSound, activeTaskId, incrementTaskPomodoro, recordSessionDuration, user, pushSessionToDb]);

  // Global Keyboard Shortcuts (Space, Esc, Ctrl+J / Cmd+J)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea';

      // Ctrl/Cmd + J -> Brain Dump Quick Capture
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setBrainDumpOpen((prev) => !prev);
        return;
      }

      // Space -> Start/Pause (only when not typing in inputs)
      if (e.code === 'Space' && !isInput) {
        e.preventDefault();
        toggleTimer();
        return;
      }

      // Esc -> Close drawers or reset
      if (e.key === 'Escape') {
        if (
          todoOpen ||
          soundsOpen ||
          brainDumpOpen ||
          settingsOpen ||
          themeModalOpen ||
          rankModalOpen ||
          statsModalOpen ||
          authModalOpen ||
          goalPlanOpen ||
          upgradeModalOpen
        ) {
          setTodoOpen(false);
          setSoundsOpen(false);
          setBrainDumpOpen(false);
          setSettingsOpen(false);
          setThemeModalOpen(false);
          setRankModalOpen(false);
          setStatsModalOpen(false);
          setAuthModalOpen(false);
          setGoalPlanOpen(false);
          setUpgradeModalOpen(false);
        } else {
          resetTimer();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    toggleTimer,
    resetTimer,
    todoOpen,
    soundsOpen,
    brainDumpOpen,
    settingsOpen,
    themeModalOpen,
    rankModalOpen,
    statsModalOpen,
    authModalOpen,
    goalPlanOpen,
    upgradeModalOpen,
  ]);

  return (
    <ZenOverlay>
      {(isZenFaded) => (
        <main className="relative flex flex-col items-center justify-between min-h-[100dvh] w-full px-3 sm:px-6 pt-3 sm:pt-6 pb-20 md:pb-6 overflow-x-hidden overflow-y-auto">
          {/* Fullscreen Video / Image / Solid Minimal Background */}
          <BackgroundLayer />

          {/* iPadOS-Style Aesthetic Widgets Stack (Left side on wide screens) */}
          <div
            className={`transition-opacity duration-300 ${
              isZenFaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <AestheticWidgets
              onOpenSounds={() => setSoundsOpen(true)}
              onOpenTodo={() => setTodoOpen(true)}
              onOpenRank={() => setRankModalOpen(true)}
            />
          </div>

          {/* Top Brand, Greeting/Quote & Theme Controls (Zen Fades during study) */}
          <header
            className={`w-full max-w-6xl flex items-center justify-between gap-2 sm:gap-4 transition-opacity z-20 ${
              isZenFaded
                ? 'opacity-0 pointer-events-none duration-500 ease-in-out'
                : 'opacity-100 duration-150 ease-out'
            }`}
          >
            {/* Left: Brand */}
            <div className="flex items-center translate-y-0.5">
              <span className="text-xl sm:text-2xl md:text-3xl font-semibold italic tracking-tight leading-none text-foreground drop-shadow-md select-none">
                Tenpo
              </span>
            </div>

            {/* Right: Greeting, Wallpaper Studio, Dimmer & Mobile Auth Pill */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Header Greeting */}
              <div className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-2xl border border-white/10 text-xs text-foreground/80 font-light leading-none select-none shadow-md">
                <span className="font-medium text-foreground/90">{greeting}</span>
              </div>

              {/* Wallpaper & Theme Studio Button */}
              <div className="inline-flex items-center gap-1 sm:gap-1.5 p-1 rounded-full bg-black/45 backdrop-blur-2xl border border-white/10 shadow-lg">
                <button
                  onClick={() => setThemeModalOpen(true)}
                  className="h-8 px-2.5 sm:px-3 rounded-full inline-flex items-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/85 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  title="Click to open Wallpaper & Theme Studio (Mountains, Solids, Custom images)"
                >
                  <Palette size={14} className="text-primary shrink-0" />
                  <span className="max-w-[110px] truncate hidden sm:inline">{themeName}</span>
                </button>

                <button
                  onClick={cycleOverlayTint}
                  className="h-8 w-8 rounded-full inline-flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  title={`Wallpaper Dimmer: ${Math.round(overlayOpacity * 100)}%. Click to cycle opacity.`}
                  aria-label="Adjust wallpaper opacity"
                >
                  <Moon size={14} className={overlayOpacity >= 0.35 ? 'text-primary' : 'text-foreground/70'} />
                </button>

                {/* Account / Cloud Sync Trigger (Quick access in mobile header) */}
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className={`md:hidden h-8 px-2.5 rounded-full inline-flex items-center gap-1.5 active:scale-95 border transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    user
                      ? 'bg-primary/20 text-primary border-primary/40'
                      : 'bg-white/[0.04] hover:bg-white/[0.1] text-foreground/80 border-white/10'
                  }`}
                  title={user ? `Signed in as ${user.displayName}` : 'Sign in to sync'}
                  aria-label="Account and Cloud Sync"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: user ? (user.isCloudSynced ? '#10b981' : 'var(--primary)') : 'rgba(255,255,255,0.4)' }}
                  />
                  <span className="text-[11px] font-medium max-w-[85px] truncate">
                    {user ? user.displayName : 'Account'}
                  </span>
                </button>
              </div>
            </div>
          </header>

          {/* Central Hero: Giant Lockscreen Clock & Playback Controls */}
          <section className="relative flex flex-col items-center justify-center my-auto z-10 w-full max-w-2xl mx-auto">
            {/* Subtle soft backdrop vignette */}
            <div className="absolute -inset-10 -z-10 rounded-full bg-black/25 blur-3xl scale-125 pointer-events-none" />
            <TimerDisplay />
            <div
              className={`w-full flex items-center justify-center transition-opacity ${
                isZenFaded
                  ? 'opacity-20 hover:opacity-100 duration-500 ease-in-out'
                  : 'opacity-100 duration-150 ease-out'
              }`}
            >
              <TimerControls />
            </div>
          </section>

          {/* Bottom Dock Nav (Fades during Zen Mode) */}
          <div
            className={`w-full transition-opacity ${
              isZenFaded
                ? 'opacity-0 pointer-events-none duration-500 ease-in-out'
                : 'opacity-100 duration-150 ease-out'
            }`}
          >
            <BottomNav
              onOpenTodo={() => setTodoOpen(true)}
              onOpenSounds={() => setSoundsOpen(true)}
              onOpenBrainDump={() => setBrainDumpOpen(true)}
              onOpenRank={() => setRankModalOpen(true)}
              onOpenStats={() => setStatsModalOpen(true)}
              onOpenSettings={() => setSettingsOpen(true)}
              onOpenThemes={() => setThemeModalOpen(true)}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          </div>

          {/* Drawers */}
          <TodoDrawer
            isOpen={todoOpen}
            onClose={() => setTodoOpen(false)}
            onOpenGoalPlanner={() => setGoalPlanOpen(true)}
            onOpenUpgrade={() => setUpgradeModalOpen(true)}
          />

          <SoundMixerDrawer
            isOpen={soundsOpen}
            onClose={() => setSoundsOpen(false)}
          />

          <BrainDumpDrawer
            isOpen={brainDumpOpen}
            onClose={() => setBrainDumpOpen(false)}
          />

          <SettingsDrawer
            isOpen={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            onOpenGoalPlanner={() => setGoalPlanOpen(true)}
            onOpenUpgrade={() => setUpgradeModalOpen(true)}
            onOpenThemes={() => setThemeModalOpen(true)}
            onOpenAuth={() => setAuthModalOpen(true)}
          />

          {/* Modals */}
          <ThemeSelectorModal
            isOpen={themeModalOpen}
            onClose={() => setThemeModalOpen(false)}
          />

          <RankModal
            isOpen={rankModalOpen}
            onClose={() => setRankModalOpen(false)}
          />

          <StatsModal
            isOpen={statsModalOpen}
            onClose={() => setStatsModalOpen(false)}
          />

          <AuthModal
            isOpen={authModalOpen || globalAuthOpen}
            onClose={() => {
              setAuthModalOpen(false);
              setGlobalAuthOpen(false);
            }}
          />

          <GoalPlanModal
            isOpen={goalPlanOpen}
            onClose={() => setGoalPlanOpen(false)}
            onOpenTodo={() => setTodoOpen(true)}
          />

          <UpgradeModal
            isOpen={upgradeModalOpen}
            onClose={() => setUpgradeModalOpen(false)}
            onUnlocked={() => {
              setUpgradeModalOpen(false);
              setGoalPlanOpen(true);
            }}
          />
        </main>
      )}
    </ZenOverlay>
  );
}
