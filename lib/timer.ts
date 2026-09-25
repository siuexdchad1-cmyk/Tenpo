// ==============================================================================
// TENPO TIMER ENGINE (Delta-based, Visibility-Corrected)
// Never drifts in background tabs or throttled timers.
// ==============================================================================

export type TimerPhase = 'focus' | 'short_break' | 'long_break';
export type TimerMode = 'pomodoro' | 'flow' | 'custom';

export interface PresetConfig {
  id: string;
  name: string;
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  longBreakInterval: number; // completed focus sessions before long break
}

export const TIMER_PRESETS: Record<string, PresetConfig> = {
  classic: {
    id: 'classic',
    name: 'Classic Pomodoro',
    focusMin: 25,
    shortBreakMin: 5,
    longBreakMin: 15,
    longBreakInterval: 4,
  },
  deep_work: {
    id: 'deep_work',
    name: 'Deep Work (Default)',
    focusMin: 50,
    shortBreakMin: 10,
    longBreakMin: 20,
    longBreakInterval: 3,
  },
  ultradian: {
    id: 'ultradian',
    name: 'Ultradian Rhythm',
    focusMin: 90,
    shortBreakMin: 20,
    longBreakMin: 30,
    longBreakInterval: 2,
  },
  animedoro: {
    id: 'animedoro',
    name: 'Animedoro',
    focusMin: 40,
    shortBreakMin: 20,
    longBreakMin: 30,
    longBreakInterval: 3,
  },
};

export const DEFAULT_PRESET = TIMER_PRESETS.deep_work;

/**
 * Format total seconds into MM:SS or HH:MM:SS
 */
export function formatTime(seconds: number): string {
  const totalSec = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const paddedMins = String(mins).padStart(2, '0');
  const paddedSecs = String(secs).padStart(2, '0');

  if (hrs > 0) {
    const paddedHrs = String(hrs).padStart(2, '0');
    return `${paddedHrs}:${paddedMins}:${paddedSecs}`;
  }

  return `${paddedMins}:${paddedSecs}`;
}

/**
 * Live document.title updater
 */
export function updateDocumentTitle(formattedTime: string, phase: TimerPhase, isRunning: boolean): void {
  if (typeof document === 'undefined') return;

  const phaseLabel =
    phase === 'focus' ? 'Focus' : phase === 'short_break' ? 'Short Break' : 'Long Break';

  if (!isRunning) {
    document.title = `(${formattedTime} - Paused) Tenpo`;
  } else {
    document.title = `(${formattedTime}) ${phaseLabel} | Tenpo`;
  }
}

/**
 * Session qualification rule: only sessions >= 5 minutes (300 sec)
 * earn rank points and count towards daily streak targets.
 */
export const MIN_QUALIFIED_STUDY_SECONDS = 300; // 5 minutes

export function isSessionQualified(durationSec: number): boolean {
  return durationSec >= MIN_QUALIFIED_STUDY_SECONDS;
}
