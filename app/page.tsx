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

// Stores & Audio
import { useTimerStore } from '@/store/timerStore';
import { useTaskStore } from '@/store/taskStore';
import { useRankStore } from '@/store/rankStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { audioManager } from '@/lib/audio';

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
  const { chimeSound, theme, font } = useSettingsStore();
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

  // Reference for previous phase to detect completion transitions
  const prevPhaseRef = useRef(phase);

  // Initialize Auth & Rank on startup
  useEffect(() => {
    initAuth();
    initRankOnOpen();
  }, [initAuth, initRankOnOpen]);

  // Apply theme and font attributes to body
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);

    const fontClassMap: Record<string, string> = {
      Outfit: 'font-sans',
      Inter: 'font-sans',
      'Space Grotesk': 'font-mono',
      'JetBrains Mono': 'font-mono',
      Lexend: 'font-sans',
      'Playfair Display': 'font-serif',
      Poppins: 'font-sans',
    };
    document.body.className = `${fontClassMap[font] || 'font-sans'} antialiased`;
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
          goalPlanOpen
        ) {
          setTodoOpen(false);
          setSoundsOpen(false);
          setBrainDumpOpen(false);
          setSettingsOpen(false);
          setRankModalOpen(false);
          setStatsModalOpen(false);
          setAuthModalOpen(false);
          setGoalPlanOpen(false);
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
  ]);

  return (
    <ZenOverlay>
      {(isZenFaded) => (
        <main className="relative flex flex-col items-center justify-between min-h-screen w-full px-4 py-8 overflow-hidden">
          {/* Fullscreen Video / Image / Gradient Background */}
          <BackgroundLayer />

          {/* Top Brand & Mode Bar (Zen Fades during study) */}
          <header
            className={`w-full max-w-5xl flex items-center justify-between transition-opacity ${
              isZenFaded
                ? 'opacity-0 pointer-events-none duration-500 ease-in-out'
                : 'opacity-100 duration-150 ease-out'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl font-black tracking-widest text-foreground drop-shadow-md">
                TENPO
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-white/[0.08] text-foreground/70 font-semibold tracking-wider uppercase border border-white/10">
                Focus Sanctuary
              </span>
            </div>

            {/* Mode Switcher pill (Pomodoro / Flow) */}
            <div className="relative flex items-center p-1 rounded-2xl bg-black/45 backdrop-blur-2xl border border-white/10 shadow-lg">
              <button
                onClick={() => useTimerStore.getState().setMode('pomodoro')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  mode === 'pomodoro'
                    ? 'bg-primary text-primary-foreground shadow-md font-bold'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                Pomodoro
              </button>
              <button
                onClick={() => useTimerStore.getState().setMode('flow')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  mode === 'flow'
                    ? 'bg-primary text-primary-foreground shadow-md font-bold'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                Flow (Count-up)
              </button>
            </div>
          </header>

          {/* Central Hero: Readout, Task, Dots & Playback Controls */}
          <section className="flex flex-col items-center justify-center my-auto z-10 w-full max-w-3xl">
            <TimerDisplay />
            <div
              className={`transition-opacity ${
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
              onOpenGoalPlan={() => setGoalPlanOpen(true)}
            />
          </div>

          {/* Drawers */}
          <TodoDrawer
            isOpen={todoOpen}
            onClose={() => setTodoOpen(false)}
            onOpenGoalPlanner={() => setGoalPlanOpen(true)}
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
        </main>
      )}
    </ZenOverlay>
  );
}
