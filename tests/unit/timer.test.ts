import { describe, it, expect, beforeEach } from 'vitest';
import {
  formatTime,
  isSessionQualified,
  TIMER_PRESETS,
  DEFAULT_PRESET,
  MIN_QUALIFIED_STUDY_SECONDS,
} from '../../lib/timer';
import { useTimerStore } from '../../store/timerStore';

describe('Timer Engine - formatTime', () => {
  it('formats zero seconds as 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('formats seconds under one minute', () => {
    expect(formatTime(9)).toBe('00:09');
    expect(formatTime(59)).toBe('00:59');
  });

  it('formats standard MM:SS minute values', () => {
    expect(formatTime(60)).toBe('01:00');
    expect(formatTime(300)).toBe('05:00');
    expect(formatTime(1500)).toBe('25:00');
    expect(formatTime(3000)).toBe('50:00');
  });

  it('formats hours as HH:MM:SS when duration >= 3600', () => {
    expect(formatTime(3600)).toBe('01:00:00');
    expect(formatTime(3665)).toBe('01:01:05');
    expect(formatTime(7200)).toBe('02:00:00');
    expect(formatTime(36000)).toBe('10:00:00');
  });

  it('handles negative inputs safely by clamping to 00:00', () => {
    expect(formatTime(-15)).toBe('00:00');
  });
});

describe('Timer Engine - isSessionQualified', () => {
  it('rejects sessions shorter than 5 minutes (300 seconds)', () => {
    expect(isSessionQualified(0)).toBe(false);
    expect(isSessionQualified(120)).toBe(false);
    expect(isSessionQualified(299)).toBe(false);
    expect(MIN_QUALIFIED_STUDY_SECONDS).toBe(300);
  });

  it('accepts sessions of 5 minutes or more', () => {
    expect(isSessionQualified(300)).toBe(true);
    expect(isSessionQualified(1500)).toBe(true);
    expect(isSessionQualified(3000)).toBe(true);
  });
});

describe('Timer Engine - Presets Configuration', () => {
  it('provides Classic Pomodoro 25/5/15', () => {
    const classic = TIMER_PRESETS.classic;
    expect(classic).toBeDefined();
    expect(classic.focusMin).toBe(25);
    expect(classic.shortBreakMin).toBe(5);
    expect(classic.longBreakMin).toBe(15);
  });

  it('provides Deep Work 50/10/20 as default preset', () => {
    const deepWork = TIMER_PRESETS.deep_work;
    expect(deepWork).toBeDefined();
    expect(deepWork.focusMin).toBe(50);
    expect(deepWork.shortBreakMin).toBe(10);
    expect(deepWork.longBreakMin).toBe(20);
    expect(DEFAULT_PRESET.id).toBe('deep_work');
  });

  it('provides Ultradian 90/20/30', () => {
    const ultradian = TIMER_PRESETS.ultradian;
    expect(ultradian).toBeDefined();
    expect(ultradian.focusMin).toBe(90);
    expect(ultradian.shortBreakMin).toBe(20);
    expect(ultradian.longBreakMin).toBe(30);
  });

  it('provides Animedoro 40/20/30', () => {
    const animedoro = TIMER_PRESETS.animedoro;
    expect(animedoro).toBeDefined();
    expect(animedoro.focusMin).toBe(40);
    expect(animedoro.shortBreakMin).toBe(20);
    expect(animedoro.longBreakMin).toBe(30);
  });
});

describe('Timer Store - Phase and Mode Switching', () => {
  beforeEach(() => {
    useTimerStore.setState({
      phase: 'focus',
      mode: 'pomodoro',
      completedSessionSignal: 0,
      isRunning: false,
    });
  });

  it('does not increment completedSessionSignal when switching from focus to short break, long break, or flow', () => {
    const store = useTimerStore.getState();

    // Switch to short break
    store.setPhase('short_break');
    expect(useTimerStore.getState().phase).toBe('short_break');
    expect(useTimerStore.getState().completedSessionSignal).toBe(0);

    // Switch to long break
    store.setPhase('long_break');
    expect(useTimerStore.getState().phase).toBe('long_break');
    expect(useTimerStore.getState().completedSessionSignal).toBe(0);

    // Switch to flow
    store.setMode('flow');
    expect(useTimerStore.getState().mode).toBe('flow');
    expect(useTimerStore.getState().completedSessionSignal).toBe(0);

    // Switch back to focus
    store.setPhase('focus');
    expect(useTimerStore.getState().phase).toBe('focus');
    expect(useTimerStore.getState().completedSessionSignal).toBe(0);
  });

  it('increments completedSessionSignal when a focus session genuinely completes', () => {
    const store = useTimerStore.getState();
    expect(store.completedSessionSignal).toBe(0);

    store.completeCurrentSession();
    expect(useTimerStore.getState().completedSessionSignal).toBe(1);
  });
});

