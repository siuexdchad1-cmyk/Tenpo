// ==============================================================================
// TENPO TIMER STORE (Zustand + Persist)
// Timestamp-delta based, visibility-resistant, localStorage-backed.
// Persists active timer state so refresh resumes exactly where you left off.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  TimerPhase,
  TimerMode,
  TIMER_PRESETS,
  PresetConfig,
  formatTime,
  updateDocumentTitle,
  isSessionQualified,
} from '../lib/timer';
import { SessionLog } from '../lib/types';
import { audioManager } from '../lib/audio';
import { supabase } from '../lib/supabaseClient';

export type { SessionLog };

interface TimerStoreState {
  // Config
  selectedPresetId: string;
  mode: TimerMode;
  phase: TimerPhase;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cycleCount: number; // 0 to 4 dots

  // Active Session State
  isRunning: boolean;
  secondsRemaining: number;
  flowSecondsElapsed: number;
  targetEndTime: number | null; // Date.now() timestamp when timer should end
  sessionStartTime: number | null;
  currentFocusTitle: string;
  activeSubjectId: string | null;
  activeTaskId: string | null;

  // Break Tracking (auto-counted whenever paused)
  breakTotalSeconds: number;
  breakStartTime: number | null;

  // History Logs
  sessions: SessionLog[];

  // Completion Signal (increments only on genuine focus timer completion)
  completedSessionSignal: number;

  // Actions
  setMode: (mode: TimerMode) => void;
  setPhase: (phase: TimerPhase) => void;
  setFocusMinutes: (minutes: number) => void;
  applyPreset: (presetId: string) => void;
  setFocusTitle: (title: string) => void;
  setActiveSubjectId: (id: string | null) => void;
  setActiveTaskId: (id: string | null) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  toggleTimer: () => void;
  skipPhase: () => void;
  resetTimer: () => void;
  extendTime: (extraSeconds?: number) => void;
  tick: () => void;
  rehydrateTimer: () => void;
  completeCurrentSession: () => SessionLog | null;
  addSessionLog: (session: SessionLog) => void;
  setSessions: (sessions: SessionLog[]) => void;
  pushSessionToDb: (session: SessionLog, userId: string) => Promise<void>;
}

export const useTimerStore = create<TimerStoreState>()(
  persist(
    (set, get) => ({
      selectedPresetId: 'deep_work',
      mode: 'pomodoro',
      phase: 'focus',
      focusMinutes: 50,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      cycleCount: 0,

      isRunning: false,
      secondsRemaining: 50 * 60,
      flowSecondsElapsed: 0,
      breakTotalSeconds: 0,
      breakStartTime: null,
      targetEndTime: null,
      sessionStartTime: null,
      currentFocusTitle: 'Deep Study Session',
      activeSubjectId: null,
      activeTaskId: null,
      sessions: [],
      completedSessionSignal: 0,

      setMode: (mode) => {
        const { focusMinutes } = get();
        const seconds = focusMinutes * 60;

        set({
          mode,
          phase: 'focus',
          isRunning: false,
          targetEndTime: null,
          sessionStartTime: null,
          secondsRemaining: mode === 'flow' ? 0 : seconds,
          flowSecondsElapsed: 0,
          breakTotalSeconds: 0,
          breakStartTime: null,
        });

        updateDocumentTitle(mode === 'flow' ? '00:00' : formatTime(seconds), 'focus', false);
      },

      setPhase: (phase) => {
        const { focusMinutes, shortBreakMinutes, longBreakMinutes } = get();
        let seconds = focusMinutes * 60;
        if (phase === 'short_break') seconds = shortBreakMinutes * 60;
        if (phase === 'long_break') seconds = longBreakMinutes * 60;

        set({
          phase,
          mode: 'pomodoro',
          isRunning: false,
          targetEndTime: null,
          sessionStartTime: null,
          secondsRemaining: seconds,
          flowSecondsElapsed: 0,
        });

        updateDocumentTitle(formatTime(seconds), phase, false);
      },

      setFocusMinutes: (minutes: number) => {
        const safeMin = Math.max(1, Math.min(720, Math.round(minutes)));
        const { isRunning, mode } = get();
        const seconds = safeMin * 60;

        if (isRunning && mode !== 'flow') {
          set({
            focusMinutes: safeMin,
            secondsRemaining: seconds,
            targetEndTime: Date.now() + seconds * 1000,
          });
        } else {
          set({
            focusMinutes: safeMin,
            secondsRemaining: seconds,
          });
        }

        updateDocumentTitle(formatTime(seconds), 'focus', isRunning);
      },

      applyPreset: (presetId) => {
        const preset = TIMER_PRESETS[presetId] || TIMER_PRESETS.deep_work;
        const { phase, mode } = get();
        let seconds = preset.focusMin * 60;
        if (phase === 'short_break') seconds = preset.shortBreakMin * 60;
        if (phase === 'long_break') seconds = preset.longBreakMin * 60;

        set({
          selectedPresetId: preset.id,
          focusMinutes: preset.focusMin,
          shortBreakMinutes: preset.shortBreakMin,
          longBreakMinutes: preset.longBreakMin,
          secondsRemaining: mode === 'flow' ? 0 : seconds,
          isRunning: false,
          targetEndTime: null,
          sessionStartTime: null,
          flowSecondsElapsed: 0,
        });

        updateDocumentTitle(mode === 'flow' ? '00:00' : formatTime(seconds), phase, false);
      },

      setFocusTitle: (currentFocusTitle) => set({ currentFocusTitle }),
      setActiveSubjectId: (activeSubjectId) => set({ activeSubjectId }),
      setActiveTaskId: (activeTaskId) => set({ activeTaskId }),

      startTimer: () => {
        const {
          isRunning,
          secondsRemaining,
          mode,
          flowSecondsElapsed,
          breakStartTime,
          breakTotalSeconds,
        } = get();
        if (isRunning) return;

        // Unlock audio context on user gesture
        audioManager.initOnGesture();

        const now = Date.now();
        let updatedBreakTotal = breakTotalSeconds;
        if (breakStartTime) {
          updatedBreakTotal += Math.max(0, Math.floor((now - breakStartTime) / 1000));
        }

        if (mode === 'flow') {
          set({
            isRunning: true,
            breakStartTime: null,
            breakTotalSeconds: updatedBreakTotal,
            sessionStartTime: now - flowSecondsElapsed * 1000,
          });
        } else {
          set({
            isRunning: true,
            breakStartTime: null,
            breakTotalSeconds: updatedBreakTotal,
            sessionStartTime: get().sessionStartTime || now,
            targetEndTime: now + secondsRemaining * 1000,
          });
        }
      },

      pauseTimer: () => {
        const { isRunning, targetEndTime } = get();
        if (!isRunning) return;

        let secondsRemaining = get().secondsRemaining;
        if (targetEndTime) {
          const diff = Math.ceil((targetEndTime - Date.now()) / 1000);
          secondsRemaining = Math.max(0, diff);
        }

        const now = Date.now();
        set({
          isRunning: false,
          targetEndTime: null,
          secondsRemaining,
          breakStartTime: now,
        });

        const formatted = formatTime(secondsRemaining);
        updateDocumentTitle(formatted, get().phase, false);
      },

      toggleTimer: () => {
        const { isRunning, startTimer, pauseTimer } = get();
        if (isRunning) pauseTimer();
        else startTimer();
      },

      skipPhase: () => {
        const { phase, cycleCount, focusMinutes, shortBreakMinutes, longBreakMinutes } = get();
        let nextPhase: TimerPhase = 'focus';
        let nextCycle = cycleCount;
        let nextSeconds = focusMinutes * 60;

        if (phase === 'focus') {
          nextCycle = cycleCount + 1;
          if (nextCycle >= 4) {
            nextPhase = 'long_break';
            nextSeconds = longBreakMinutes * 60;
          } else {
            nextPhase = 'short_break';
            nextSeconds = shortBreakMinutes * 60;
          }
        } else {
          // Break finished -> back to focus
          if (phase === 'long_break') nextCycle = 0;
          nextPhase = 'focus';
          nextSeconds = focusMinutes * 60;
        }

        set({
          phase: nextPhase,
          cycleCount: nextCycle,
          secondsRemaining: nextSeconds,
          isRunning: false,
          targetEndTime: null,
          sessionStartTime: null,
          flowSecondsElapsed: 0,
        });

        updateDocumentTitle(formatTime(nextSeconds), nextPhase, false);
      },

      resetTimer: () => {
        const { focusMinutes, mode } = get();
        const seconds = mode === 'flow' ? 0 : focusMinutes * 60;

        set({
          isRunning: false,
          targetEndTime: null,
          sessionStartTime: null,
          secondsRemaining: seconds,
          flowSecondsElapsed: 0,
          breakTotalSeconds: 0,
          breakStartTime: null,
        });

        updateDocumentTitle(formatTime(seconds), 'focus', false);
      },

      extendTime: (extraSeconds = 300) => {
        const { isRunning, secondsRemaining, targetEndTime, mode } = get();
        if (mode === 'flow') return;

        const newRemaining = secondsRemaining + extraSeconds;
        let newTarget = targetEndTime;
        if (isRunning && targetEndTime) {
          newTarget = targetEndTime + extraSeconds * 1000;
        }

        set({
          secondsRemaining: newRemaining,
          targetEndTime: newTarget,
        });

        updateDocumentTitle(formatTime(newRemaining), get().phase, isRunning);
      },

      tick: () => {
        const { isRunning, mode, targetEndTime, sessionStartTime, phase, breakStartTime } = get();
        const now = Date.now();

        if (!isRunning) {
          // If paused on break, ping state to ensure subscribers get live time updates
          if (breakStartTime) {
            set((state) => ({ ...state }));
          }
          return;
        }

        if (mode === 'flow') {
          if (sessionStartTime) {
            const elapsed = Math.floor((now - sessionStartTime) / 1000);
            set({ flowSecondsElapsed: elapsed });
            updateDocumentTitle(formatTime(elapsed), phase, true);
          }
          return;
        }

        // Countdown Mode (Pomodoro / Custom)
        if (targetEndTime) {
          const diff = Math.ceil((targetEndTime - now) / 1000);
          if (diff <= 0) {
            // Timer Finished!
            set({ secondsRemaining: 0 });
            get().completeCurrentSession();
          } else {
            set({ secondsRemaining: diff });
            updateDocumentTitle(formatTime(diff), phase, true);
          }
        }
      },

      completeCurrentSession: () => {
        const {
          phase,
          mode,
          activeSubjectId,
          activeTaskId,
          sessionStartTime,
          focusMinutes,
          flowSecondsElapsed,
          skipPhase,
        } = get();

        const durationSec =
          mode === 'flow'
            ? flowSecondsElapsed
            : phase === 'focus'
            ? focusMinutes * 60
            : 0;

        let session: SessionLog | null = null;
        if (phase === 'focus' && durationSec > 0) {
          session = {
            id: `sess_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            subjectId: activeSubjectId,
            taskId: activeTaskId,
            mode,
            durationSec,
            startedAt: new Date(sessionStartTime || Date.now() - durationSec * 1000).toISOString(),
            completed: true,
          };

          set((state) => ({
            sessions: [session!, ...state.sessions],
            completedSessionSignal: state.completedSessionSignal + 1,
          }));
        }

        // Auto advance to break
        skipPhase();

        return session;
      },

      addSessionLog: (session) =>
        set((state) => ({
          sessions: [session, ...state.sessions],
        })),

      setSessions: (sessions) => set({ sessions }),

      // Called once on app mount — corrects secondsRemaining using the
      // persisted targetEndTime so a page refresh resumes the countdown.
      rehydrateTimer: () => {
        const { isRunning, mode, targetEndTime, sessionStartTime } = get();
        if (!isRunning) return;

        const now = Date.now();

        if (mode === 'flow') {
          if (sessionStartTime) {
            const elapsed = Math.floor((now - sessionStartTime) / 1000);
            set({ flowSecondsElapsed: elapsed });
          }
          return;
        }

        // Countdown mode: recalculate remaining seconds from persisted end time
        if (targetEndTime) {
          const diff = Math.ceil((targetEndTime - now) / 1000);
          if (diff <= 0) {
            // Timer finished while page was closed — complete the session now
            set({ secondsRemaining: 0 });
            get().completeCurrentSession();
          } else {
            set({ secondsRemaining: diff });
          }
        }
      },

      // Immediately push a single completed session to Supabase without
      // waiting for the next full syncNow cycle.
      pushSessionToDb: async (session, userId) => {
        if (!supabase || !userId) return;
        try {
          await supabase.from('sessions').upsert(
            {
              id: session.id,
              user_id: userId,
              subject_id: session.subjectId || null,
              task_id: session.taskId || null,
              mode: session.mode,
              duration_sec: session.durationSec,
              started_at: session.startedAt,
              completed: session.completed,
            },
            { onConflict: 'id' }
          );
        } catch (err) {
          console.warn('[TimerStore] Immediate session push failed (will retry on next sync):', err);
        }
      },
    }),
    {
      name: 'tenpo_timer_state_v2', // bumped version to clear stale v1 state
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Config
        selectedPresetId: state.selectedPresetId,
        mode: state.mode,
        phase: state.phase,
        focusMinutes: state.focusMinutes,
        shortBreakMinutes: state.shortBreakMinutes,
        longBreakMinutes: state.longBreakMinutes,
        cycleCount: state.cycleCount,
        currentFocusTitle: state.currentFocusTitle,
        activeSubjectId: state.activeSubjectId,
        activeTaskId: state.activeTaskId,
        sessions: state.sessions,
        // Active running state — persisted so refresh resumes mid-session
        isRunning: state.isRunning,
        targetEndTime: state.targetEndTime,
        sessionStartTime: state.sessionStartTime,
        flowSecondsElapsed: state.flowSecondsElapsed,
        breakTotalSeconds: state.breakTotalSeconds,
        breakStartTime: state.breakStartTime,
      }),
    }
  )
);
