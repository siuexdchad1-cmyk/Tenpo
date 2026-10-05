'use client';

import React, { useState, useEffect } from 'react';
import { useTimerStore } from '../store/timerStore';
import { useSubjectStore } from '../store/subjectStore';
import { useRankStore } from '../store/rankStore';
import { useSettingsStore } from '../store/settingsStore';
import { formatTime } from '../lib/timer';
import { Plus, Pencil, Check, X, Target, Calendar } from 'lucide-react';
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
  const { getActiveTheme } = useSettingsStore();

  const activeTheme = getActiveTheme();
  const timerStyle = activeTheme.timerStyle;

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

  const isPresetSelected = FOCUS_PRESETS.includes(focusMinutes);

  // Formatted live date header inspired by lockscreen aesthetic
  const [dateFormatted, setDateFormatted] = useState('');
  useEffect(() => {
    const today = new Date();
    setDateFormatted(
      today.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    );
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center text-center select-none w-full max-w-2xl mx-auto px-3 sm:px-4">
      {/* 1. Date Header / Context Badge directly above clock (Lockscreen style) */}
      <div className="flex items-center gap-2 mb-1 z-10">
        <span
          className="text-xs sm:text-sm font-medium tracking-widest uppercase transition-colors"
          style={{
            color: timerStyle.textColor,
            opacity: 0.75,
            textShadow: timerStyle.textShadow || '0 2px 10px rgba(0,0,0,0.5)',
          }}
        >
          {dateFormatted}
        </span>
        {activeSubject && (
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border backdrop-blur-md shadow-sm transition-[background-color,border-color] duration-200"
            style={{
              backgroundColor: `${activeSubject.color}20`,
              borderColor: `${activeSubject.color}50`,
              color: activeSubject.color,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: activeSubject.color }}
            />
            <span>{activeSubject.name}</span>
          </div>
        )}
      </div>

      {/* 2. GIANT LOCKSCREEN CLOCK TYPOGRAPHY (No circular ring) */}
      <div className="relative flex flex-col items-center justify-center my-0.5 sm:my-1 w-full overflow-visible">
        <h1
          className={`font-lockscreen font-normal tracking-tight selection:bg-primary/30 flex items-center justify-center select-none transition-all duration-300 drop-shadow-2xl ${
            displayTime.length > 8
              ? 'text-[3.5rem] xs:text-[4.5rem] sm:text-[6rem] md:text-[7.5rem] leading-[0.88]'
              : displayTime.length > 5
              ? 'text-[4.5rem] xs:text-[5.5rem] sm:text-[7rem] md:text-[8.5rem] lg:text-[9.5rem] leading-[0.85]'
              : 'text-[7.5rem] xs:text-[9.5rem] sm:text-[12rem] md:text-[14rem] lg:text-[16rem] leading-[0.82]'
          }`}
          style={{
            color: timerStyle.textColor,
            textShadow: timerStyle.textShadow || '0 4px 30px rgba(0,0,0,0.85)',
          }}
        >
          {displayTime}
        </h1>
      </div>

      {/* 3. Session Status (Highlights Break timer when paused) */}
      <div className="flex items-center gap-2 mb-2.5 z-10">
        <span
          className={`text-[11px] sm:text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full border backdrop-blur-xl shadow-md transition-colors ${
            !isRunning && breakStartTime
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
              : 'bg-black/35 text-white/70 border-white/10'
          }`}
        >
          {!isRunning && breakStartTime
            ? `Break • ${formatTime(currentBreakSeconds)}`
            : mode === 'flow'
            ? 'Flow Session'
            : 'Focus Session'}
        </span>

        {/* Quick +5 Min Extension Button */}
        {mode !== 'flow' ? (
          <button
            onClick={() => extendTime(300)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.16] active:scale-95 text-white/80 hover:text-white border border-white/10 backdrop-blur-md shadow-sm transition-all text-[11px] font-medium leading-none cursor-pointer"
            title="Extend countdown by 5 minutes"
            aria-label="Extend 5 minutes"
          >
            <Plus size={11} />
            <span>+5m</span>
          </button>
        ) : null}
      </div>

      {/* 4. Interactive Editable Focus Title */}
      <div className="flex flex-col items-center gap-2 mb-3 max-w-lg z-10">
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
              className="bg-transparent text-white text-center text-sm font-medium outline-none w-64 max-w-xs placeholder-white/40 leading-none"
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
            className="group inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-black/40 hover:bg-black/60 border border-white/10 hover:border-white/20 backdrop-blur-xl shadow-lg transition-[transform,background-color,border-color] duration-fast ease-spring active:scale-95"
            title="Click to rename active focus task"
          >
            <Target size={13} className="text-white/40 group-hover:text-primary transition-colors" />
            <span className="text-xs sm:text-sm font-medium text-white/90 group-hover:text-white tracking-wide leading-none">
              {currentFocusTitle || 'Deep Study Session'}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-white/60 group-hover:text-white group-hover:bg-white/20 transition-all font-light leading-none">
              <Pencil size={10} />
              <span>Edit</span>
            </span>
          </button>
        )}
      </div>

      {/* 5. Streamlined Mode Tabs: Focus Mode & Flow Mode */}
      <div
        role="tablist"
        aria-label="Timer Mode"
        className="relative w-full max-w-[260px] flex items-center p-1 rounded-full bg-black/40 backdrop-blur-2xl border border-white/10 shadow-xl mb-3 z-10 mx-auto"
      >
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

      {/* 6. Preset Interval Buttons + Custom Time (Focus Mode only) */}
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
                title={`Set ${mins} minutes`}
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

      {/* 7. Live Session Stats: Focus Time, Break Time (on pause), and Total Time */}
      <div className="z-10 mt-1 mb-1.5 flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-[11px] sm:text-xs shadow-md max-w-[92vw] overflow-hidden">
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

      {/* 8. Daily Study Goal Indicator */}
      <div className="z-10 mb-3 flex items-center justify-center gap-2 text-xs font-light text-white/50 tabular-nums leading-none">
        <span>Daily Goal:</span>
        <span className="font-medium text-white/80">{todayMinutesStudied} / {dailyGoalMinutes}m</span>
        <span className="text-[10px] text-white/40">({Math.round(dailyProgressRatio * 100)}%)</span>
      </div>

      {/* Inspirational Quote below timer */}
      <InspirationalQuote className="mb-2 z-10" />
    </div>
  );
};
