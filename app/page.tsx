'use client';

import React, { useEffect, useState, useRef } from 'react';
import { BackgroundLayer } from '@/components/BackgroundLayer';
import { TimerDisplay } from '@/components/TimerDisplay';
import { TimerControls } from '@/components/TimerControls';
import { BottomNav } from '@/components/BottomNav';
import { ZenOverlay } from '@/components/ZenOverlay';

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
} from 'lucide-react';
import { BACKGROUND_PRESETS } from '@/lib/backgrounds';

const INSPIRATIONAL_QUOTES = [
  'Simplicity is the prerequisite for deep focus.',
  'Where attention goes, energy flows.',
  'One focused hour beats ten distracted ones.',
  'Deep work is the superpower of the 21st century.',
  'Quiet the noise, and the work will flow.',
  'Slow is smooth, and smooth is fast.',
  'Breathe in clarity, exhale distraction.',
];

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
  } = useSettingsStore();
  const { initAuth } = useAuthStore();

  // Drawers and Modals visibility state
  const [todoOpen, setTodoOpen] = useState(false);
  const [soundsOpen, setSoundsOpen] = useState(false);
  const [brainDumpOpen, setBrainDumpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [rankModalOpen, setRankModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [goalPlanOpen, setGoalPlanOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Top-bar greeting & inspirational quote state
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [greeting, setGreeting] = useState('Good focus');

  // Reference for previous phase to detect completion transitions
  const prevPhaseRef = useRef(phase);

  // Initialize Auth & Rank on startup + Greeting & Quote
  useEffect(() => {
    initAuth();
    initRankOnOpen();
    setGreeting(getTimeGreeting());
    setQuoteIndex(Math.floor(Math.random() * INSPIRATIONAL_QUOTES.length));
  }, [initAuth, initRankOnOpen]);

  const nextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % INSPIRATIONAL_QUOTES.length);
  };

  const cycleBackground = () => {
    const currentIndex = BACKGROUND_PRESETS.findIndex((p) => p.id === selectedPresetId);
    const nextIndex = (currentIndex + 1) % BACKGROUND_PRESETS.length;
    setSelectedPresetId(BACKGROUND_PRESETS[nextIndex].id);
  };

  const cycleOverlayTint = () => {
    const steps = [0.35, 0.55, 0.75, 0.9];
    const nextStep = steps.find((s) => s > overlayOpacity + 0.05) ?? steps[0];
    setOverlayOpacity(nextStep);
  };

  const currentPreset = BACKGROUND_PRESETS.find((p) => p.id === selectedPresetId);
  const presetName = currentPreset?.name || 'Scene';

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

  // Watch for phase transitions (e.g. Focus finished -> Break started)
  useEffect(() => {
    if (prevPhaseRef.current === 'focus' && phase !== 'focus') {
      // 1. Synthesize chime sound
      audioManager.playChime(chimeSound, () => {
        // Visual flash callback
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
    }
    prevPhaseRef.current = phase;
  }, [phase, chimeSound, activeTaskId, incrementTaskPomodoro, recordSessionDuration]);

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
    rankModalOpen,
    statsModalOpen,
    authModalOpen,
    goalPlanOpen,
    upgradeModalOpen,
  ]);

  return (
    <ZenOverlay>
      {(isZenFaded) => (
        <main className="relative flex flex-col items-center justify-between min-h-screen w-full px-6 py-6 overflow-hidden">
          {/* Fullscreen Video / Image / Gradient Background */}
          <BackgroundLayer />

          {/* Top Brand, Greeting/Quote & Quick Scenery Bar (Zen Fades during study) */}
          <header
            className={`w-full max-w-6xl flex items-center justify-between gap-4 transition-opacity z-20 ${
              isZenFaded
                ? 'opacity-0 pointer-events-none duration-500 ease-in-out'
                : 'opacity-100 duration-150 ease-out'
            }`}
          >
            {/* Left: Brand + Sanctuary Badge (Exact horizontal baseline alignment) */}
            <div className="flex items-center gap-3">
              <span className="text-xl font-black tracking-widest leading-none text-foreground drop-shadow-md select-none">
                TENPO
              </span>
              <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/[0.06] text-foreground/75 text-[11px] font-medium tracking-wider uppercase border border-white/10 leading-none shadow-sm backdrop-blur-md">
                Focus Sanctuary
              </span>
            </div>

            {/* Right: Quote / Greeting & Controls Pill (Matching height & alignment) */}
            <div className="flex items-center gap-3">
              {/* Inspirational Quote with Click to Shuffle */}
              <button
                onClick={nextQuote}
                className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-foreground/75 font-light leading-none active:scale-95 transition-[transform,background-color,color] duration-fast ease-spring cursor-pointer"
                title="Click to shuffle inspirational quote"
              >
                <span className="font-medium text-foreground/90">{greeting}</span>
                <span className="text-foreground/30">•</span>
                <span className="truncate italic max-w-xs font-light">"{INSPIRATIONAL_QUOTES[quoteIndex]}"</span>
              </button>

              {/* Quick Background Scenery & Dark Overlay Controls */}
              <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-black/45 backdrop-blur-2xl border border-white/10 shadow-lg">
                <button
                  onClick={cycleBackground}
                  className="h-8 px-3 rounded-full inline-flex items-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  title={`Current Scene: ${presetName}. Click to cycle background scenery.`}
                >
                  <ImageIcon size={14} className="text-primary" />
                  <span className="max-w-[100px] truncate hidden sm:inline">{presetName}</span>
                </button>

                <button
                  onClick={cycleOverlayTint}
                  className="h-8 w-8 rounded-full inline-flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  title={`Dark Overlay: ${Math.round(overlayOpacity * 100)}%. Click to cycle dimness.`}
                  aria-label="Adjust dark overlay opacity"
                >
                  <Moon size={14} className={overlayOpacity >= 0.7 ? 'text-primary' : 'text-foreground/70'} />
                </button>
              </div>
            </div>
          </header>

          {/* Central Hero: Readout, Task, Dots & Playback Controls (Mathematically Centered) */}
          <section className="relative flex flex-col items-center justify-center my-auto z-10 w-full max-w-xl mx-auto">
            {/* Subtle radial backdrop vignette behind hero for pristine contrast over busy neon/photo backgrounds */}
            <div className="absolute -inset-10 -z-10 rounded-full bg-black/45 blur-3xl scale-110 pointer-events-none" />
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
          />

          {/* Modals */}
          <RankModal
            isOpen={rankModalOpen}
            onClose={() => setRankModalOpen(false)}
          />

          <StatsModal
            isOpen={statsModalOpen}
            onClose={() => setStatsModalOpen(false)}
          />

          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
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
