'use client';

import React, { useState } from 'react';
import { useTimerStore } from '../store/timerStore';
import { useSubjectStore } from '../store/subjectStore';
import { useRankStore } from '../store/rankStore';
import { formatTime } from '../lib/timer';
import { Plus, Pencil, Check, X, Target } from 'lucide-react';
import { InspirationalQuote } from './InspirationalQuote';

const FOCUS_PRESETS = [5, 10, 15, 25, 45, 60];

export const TimerDisplay: React.FC = () => {
  const {
    mode,
    setMode,
    secondsRemaining,
    flowSecondsElapsed,
    breakTotalSeconds,
    breakStartTime,
    currentFocusTitle,
    setFocusTitle,
    extendTime,
    activeSubjectId,
    focusMinutes,
    setFocusMinutes,
    isRunning,
  } = useTimerStore();

  const { subjects } = useSubjectStore();
  const { dailyGoalMinutes, todayMinutesStudied } = useRankStore();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [inputVal, setInputVal] = useState(currentFocusTitle);

  const [isEditingCustomTime, setIsEditingCustomTime] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState(String(focusMinutes));

  const activeSubject = subjects.find((s) => s.id === activeSubjectId);

  // Readout calculation: Flow counts up, focus counts down
  const displayTime =
    mode === 'flow' ? formatTime(flowSecondsElapsed) : formatTime(secondsRemaining);

  const handleTitleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (inputVal.trim()) {
      setFocusTitle(inputVal.trim());
    }
    setIsEditingTitle(false);
  };

  // 2 Modes: Focus Mode & Flow Mode
  type ActiveTabKey = 'focus' | 'flow';
  const activeTab: ActiveTabKey = mode === 'flow' ? 'flow' : 'focus';

  const tabs: { id: ActiveTabKey; label: string }[] = [
    { id: 'focus', label: 'Focus Mode' },
    { id: 'flow', label: 'Flow Mode' },
  ];

  const activeTabIndex = tabs.findIndex((t) => t.id === activeTab);

  const handleTabSelect = (tabId: ActiveTabKey) => {
    if (tabId === 'flow') {
      setMode('flow');
    } else {
      setMode('pomodoro');
    }
  };

  // Session Progress
  const totalPhaseSeconds = focusMinutes * 60;
  const countdownRatio = totalPhaseSeconds > 0 ? secondsRemaining / totalPhaseSeconds : 1;
  const progressRatio = mode === 'flow' ? (flowSecondsElapsed % 3600) / 3600 : countdownRatio;

  // Focus, Break & Total Time calculations
  const focusElapsed =
    mode === 'flow'
      ? flowSecondsElapsed
      : Math.max(0, focusMinutes * 60 - secondsRemaining);

  const currentBreakSeconds =
    breakTotalSeconds +
    (breakStartTime ? Math.max(0, Math.floor((Date.now() - breakStartTime) / 1000)) : 0);

  const totalSessionSeconds = focusElapsed + currentBreakSeconds;

  // Daily Focus Ratio for the goal indicator below
  const dailyProgressRatio = Math.min(1, Math.max(0, todayMinutesStudied / (dailyGoalMinutes || 60)));

  const ringRadius = 158;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - Math.min(1, Math.max(0, progressRatio)));

  const isPresetSelected = FOCUS_PRESETS.includes(focusMinutes);

  return (
    <div className="relative flex flex-col items-center justify-center text-center select-none w-full max-w-xl mx-auto">
      {/* Inspirational Quote directly in upper center hero area */}
      <InspirationalQuote className="mb-3.5 z-10" />

      {/* 1. Subject Tag & Interactive Editable Focus Title */}
      <div className="flex flex-col items-center gap-2 mb-3.5 max-w-lg z-10">
        {activeSubject && (
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-md shadow-sm transition-[background-color,border-color] duration-200"
            style={{
              backgroundColor: `${activeSubject.color}18`,
              borderColor: `${activeSubject.color}45`,
              color: activeSubject.color,
            }}
          >
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: activeSubject.color }}
            />
            <span>{activeSubject.name}</span>
          </div>
        )}

        {isEditingTitle ? (
          <form
            onSubmit={handleTitleSubmit}
            className="flex items-center gap-2 bg-black/60 border border-primary/50 backdrop-blur-xl rounded-full px-4 py-1.5 shadow-2xl animate-scale-up"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setIsEditingTitle(false);
              }}
              placeholder="What are you focusing on?"
              autoFocus
              className="bg-transparent text-white text-center text-sm sm:text-base font-medium outline-none w-64 max-w-xs placeholder-white/40 leading-none"
            />
            <button
              type="submit"
              className="p-1 rounded-full bg-primary text-primary-foreground hover:opacity-90 active:scale-95 transition"
              title="Save task title"
            >
              <Check size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsEditingTitle(false)}
              className="p-1 rounded-full hover:bg-white/10 text-white/60 active:scale-95 transition"
              title="Cancel"
            >
              <X size={14} />
            </button>
          </form>
        ) : (
          <button
            onClick={() => {
              setInputVal(currentFocusTitle);
              setIsEditingTitle(true);
            }}
            className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 hover:border-white/20 backdrop-blur-xl shadow-lg transition-[transform,background-color,border-color] duration-fast ease-spring active:scale-95"
            title="Click to rename active focus task"
          >
            <Target size={14} className="text-white/40 group-hover:text-primary transition-colors" />
            <span className="text-sm sm:text-base font-medium text-white/90 group-hover:text-white tracking-wide leading-none">
              {currentFocusTitle || 'Deep Study Session'}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/60 group-hover:text-white group-hover:bg-white/20 transition-all font-light leading-none">
              <Pencil size={11} />
              <span>Edit</span>
            </span>
          </button>
        )}
      </div>

      {/* 2. Streamlined Mode Tabs: Focus Mode & Flow Mode */}
      <div
        role="tablist"
        aria-label="Timer Mode"
        className="relative w-full max-w-[280px] flex items-center p-1 rounded-full bg-black/45 backdrop-blur-2xl border border-white/10 shadow-xl mb-3 z-10 mx-auto"
      >
        {/* Animated Sliding Background Pill */}
        <div
          className="absolute top-1 bottom-1 rounded-full bg-white/[0.14] border border-white/20 shadow-md backdrop-blur-md transition-all duration-250 ease-spring pointer-events-none"
          style={{
            width: 'calc(50% - 2px)',
            left: `calc(${activeTabIndex * 50}% + 1px)`,
          }}
        />

        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabSelect(tab.id)}
              className={`relative z-10 flex-1 py-1.5 text-xs sm:text-sm font-medium rounded-full text-center transition-colors duration-fast active:scale-95 leading-none cursor-pointer ${
                isActive
                  ? 'text-white drop-shadow-sm font-semibold'
                  : 'text-white/50 hover:text-white/85'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. Preset Interval Buttons + Custom Time (Focus Mode only) */}
      {activeTab === 'focus' && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2.5 z-10 animate-fade-in max-w-sm mx-auto">
          {FOCUS_PRESETS.map((mins) => {
            const isCurrent = focusMinutes === mins;
            return (
              <button
                key={mins}
                onClick={() => {
                  setFocusMinutes(mins);
                  setIsEditingCustomTime(false);
                }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-[transform,background-color,border-color,color] duration-fast ease-spring active:scale-95 cursor-pointer leading-none ${
                  isCurrent
                    ? 'bg-primary text-primary-foreground font-semibold shadow-md border border-primary/50'
                    : 'bg-white/[0.05] hover:bg-white/[0.12] text-white/70 hover:text-white border border-white/10'
                }`}
                title={`Instant one-click: Set ${mins} minutes`}
              >
                {mins}m
              </button>
            );
          })}

          {/* Custom Time Input & Button */}
          {isEditingCustomTime ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const val = parseInt(customMinutesInput, 10);
                if (!isNaN(val) && val > 0 && val <= 720) {
                  setFocusMinutes(val);
                }
                setIsEditingCustomTime(false);
              }}
              className="inline-flex items-center gap-1 bg-black/60 border border-primary/50 backdrop-blur-xl rounded-full px-2 py-0.5 shadow-lg"
            >
              <input
                type="number"
                min="1"
                max="720"
                value={customMinutesInput}
                onChange={(e) => setCustomMinutesInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsEditingCustomTime(false);
                }}
                autoFocus
                placeholder="min"
                className="w-10 bg-transparent text-white text-center text-xs font-medium outline-none"
              />
              <button
                type="submit"
                className="p-0.5 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition"
                title="Apply custom minutes"
              >
                <Check size={12} />
              </button>
              <button
                type="button"
                onClick={() => setIsEditingCustomTime(false)}
                className="p-0.5 rounded-full hover:bg-white/10 text-white/60 transition"
                title="Cancel"
              >
                <X size={12} />
              </button>
            </form>
          ) : (
            <button
              onClick={() => {
                setCustomMinutesInput(String(focusMinutes));
                setIsEditingCustomTime(true);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-[transform,background-color,border-color,color] duration-fast ease-spring active:scale-95 cursor-pointer leading-none ${
                !isPresetSelected
                  ? 'bg-primary text-primary-foreground font-semibold shadow-md border border-primary/50'
                  : 'bg-white/[0.05] hover:bg-white/[0.12] text-white/70 hover:text-white border border-white/10'
              }`}
              title="Set custom duration"
            >
              <span>{!isPresetSelected ? `${focusMinutes}m` : 'Custom'}</span>
              <Pencil size={10} className="opacity-70" />
            </button>
          )}
        </div>
      )}

      {/* 4. Timer / Duration Readout cleanly encased inside circular frame */}
      <div className="relative w-[260px] h-[260px] xs:w-[280px] xs:h-[280px] sm:w-[320px] sm:h-[320px] md:w-[350px] md:h-[350px] rounded-full flex flex-col items-center justify-center bg-black/40 backdrop-blur-2xl border border-white/10 shadow-[0_16px_50px_rgba(0,0,0,0.6)] my-2.5 sm:my-3 select-none">
        {/* SVG Progress Ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-2" viewBox="0 0 350 350">
          {/* Background Track */}
          <circle
            cx="175"
            cy="175"
            r={ringRadius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="4.5"
          />
          {/* Active Session Countdown Fill */}
          <circle
            cx="175"
            cy="175"
            r={ringRadius}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="4.5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-[stroke-dashoffset] duration-700 ease-spring drop-shadow-[0_0_8px_var(--primary)]"
          />
        </svg>

        {/* Content strictly framed within the circle */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-4">
          {/* Status Label: Highlights Break timer when paused */}
          <span
            className={`text-[10px] sm:text-xs font-semibold tracking-widest uppercase mb-1 leading-none transition-colors ${
              !isRunning && breakStartTime ? 'text-amber-300 animate-pulse' : 'text-white/50'
            }`}
          >
            {!isRunning && breakStartTime
              ? `Break • ${formatTime(currentBreakSeconds)}`
              : mode === 'flow'
              ? 'Flow Mode'
              : 'Focus Session'}
          </span>

          {/* Clean Satoshi Typography Timer Readout (Strictly contained inside circle, adapts for HH:MM:SS) */}
          <h1
            className={`font-black tracking-tight text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.9)] tabular-nums selection:bg-primary/30 flex items-center justify-center font-sans leading-none my-1 ${
              displayTime.length > 5
                ? 'text-3xl xs:text-4xl sm:text-5xl md:text-6xl'
                : 'text-5xl xs:text-6xl sm:text-6xl md:text-7xl'
            }`}
          >
            {displayTime}
          </h1>

          {/* Quick +5 Min Extension Button inside the circle */}
          {mode !== 'flow' ? (
            <button
              onClick={() => extendTime(300)}
              className="mt-2 sm:mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.16] active:scale-95 text-white/75 hover:text-white border border-white/10 backdrop-blur-md shadow-sm transition-[transform,background-color,color] duration-fast ease-spring text-[11px] font-medium leading-none cursor-pointer"
              title="Extend current countdown by 5 minutes"
              aria-label="Extend 5 minutes"
            >
              <Plus size={12} />
              <span>+5 min</span>
            </button>
          ) : (
            <span className="mt-2 sm:mt-2.5 text-[11px] text-white/40 font-light leading-none">
              Infinite Flow
            </span>
          )}
        </div>
      </div>

      {/* 5. Live Session Stats: Focus Time, Break Time (on pause), and Total Time */}
      <div className="z-10 mt-1 sm:mt-2 mb-2 flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-[11px] sm:text-xs shadow-md max-w-[92vw] overflow-hidden">
        <div className="flex items-center gap-1.5">
          <span className="text-white/50 text-[11px] font-light uppercase tracking-wider">Focus</span>
          <span className="font-semibold text-white tabular-nums">{formatTime(focusElapsed)}</span>
        </div>
        <span className="text-white/20">•</span>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[11px] font-light uppercase tracking-wider ${
              !isRunning && breakStartTime ? 'text-amber-300 animate-pulse font-medium' : 'text-white/50'
            }`}
          >
            Break
          </span>
          <span
            className={`font-semibold tabular-nums ${
              !isRunning && breakStartTime ? 'text-amber-200' : 'text-white'
            }`}
          >
            {formatTime(currentBreakSeconds)}
          </span>
        </div>
        <span className="text-white/20">•</span>
        <div className="flex items-center gap-1.5">
          <span className="text-white/50 text-[11px] font-light uppercase tracking-wider">Total</span>
          <span className="font-semibold text-primary tabular-nums">{formatTime(totalSessionSeconds)}</span>
        </div>
      </div>

      {/* Daily Study Goal Indicator below stats */}
      <div className="z-10 mt-1 mb-4 flex items-center justify-center gap-2 text-xs font-light text-white/50 tabular-nums leading-none">
        <span>Daily Goal:</span>
        <span className="font-medium text-white/80">{todayMinutesStudied} / {dailyGoalMinutes}m</span>
        <span className="text-[10px] text-white/40">({Math.round(dailyProgressRatio * 100)}%)</span>
      </div>
    </div>
  );
};
