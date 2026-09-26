'use client';

import React, { useState } from 'react';
import { useTimerStore } from '../store/timerStore';
import { useSubjectStore } from '../store/subjectStore';
import { useTaskStore } from '../store/taskStore';
import { formatTime, TimerPhase } from '../lib/timer';
import { Plus, CheckCircle2, BookOpen } from 'lucide-react';

const DigitSlot: React.FC<{ char: string }> = ({ char }) => {
  if (char === ':') {
    return <span className="inline-block w-[0.3em] text-center opacity-80 select-none">:</span>;
  }

  return (
    <span className="inline-block relative overflow-hidden h-[1.15em] w-[0.6em] text-center align-top tabular-nums">
      <span key={char} className="inline-block">
        {char}
      </span>
    </span>
  );
};

export const TimerDisplay: React.FC = () => {
  const {
    phase,
    mode,
    setPhase,
    secondsRemaining,
    flowSecondsElapsed,
    currentFocusTitle,
    setFocusTitle,
    cycleCount,
    extendTime,
    activeSubjectId,
  } = useTimerStore();

  const { subjects } = useSubjectStore();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [inputVal, setInputVal] = useState(currentFocusTitle);

  const activeSubject = subjects.find((s) => s.id === activeSubjectId);

  const displayTime =
    mode === 'flow' ? formatTime(flowSecondsElapsed) : formatTime(secondsRemaining);

  const handleTitleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setFocusTitle(inputVal.trim());
    }
    setIsEditingTitle(false);
  };

  const tabs: { id: TimerPhase; label: string }[] = [
    { id: 'focus', label: 'Focus' },
    { id: 'short_break', label: 'Short Break' },
    { id: 'long_break', label: 'Long Break' },
  ];

  const activeTabIndex = tabs.findIndex((t) => t.id === phase);

  return (
    <div className="flex flex-col items-center justify-center text-center select-none py-4">
      {/* 1. Subject Tag & Editable Focus Title */}
      <div className="flex flex-col items-center gap-2 mb-6 max-w-lg">
        {activeSubject && (
          <div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md shadow-sm transition-[background-color,border-color] duration-200"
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
            {activeSubject.name}
          </div>
        )}

        {isEditingTitle ? (
          <form onSubmit={handleTitleSubmit} className="w-full flex justify-center">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onBlur={handleTitleSubmit}
              autoFocus
              className="bg-white/10 text-white text-center text-xl md:text-2xl font-medium px-4 py-1.5 rounded-2xl outline-none border border-primary/40 backdrop-blur-md w-full max-w-md shadow-lg"
            />
          </form>
        ) : (
          <button
            onClick={() => {
              setInputVal(currentFocusTitle);
              setIsEditingTitle(true);
            }}
            className="group flex items-center gap-2 text-white/80 hover:text-white active:scale-[0.98] transition-[transform,color] duration-150 ease-spring"
            title="Click to rename active focus task"
          >
            <span className="text-xl md:text-2xl font-medium tracking-wide">
              {currentFocusTitle}
            </span>
            <span className="opacity-0 group-hover:opacity-100 text-xs px-2 py-0.5 rounded-md bg-white/10 text-white/60 transition-opacity">
              Edit
            </span>
          </button>
        )}
      </div>

      {/* 2. Mode Tabs with Animated Sliding Pill */}
      <div
        role="tablist"
        aria-label="Timer Phase"
        className="relative inline-flex p-1 rounded-2xl bg-black/45 backdrop-blur-2xl border border-white/10 shadow-xl mb-8"
      >
        {/* Animated Sliding Background Pill */}
        <div
          className="absolute top-1 bottom-1 rounded-xl bg-white/[0.14] border border-white/20 shadow-md backdrop-blur-md transition-all duration-250 ease-spring pointer-events-none"
          style={{
            width: 'calc(33.333% - 2.6px)',
            left: `calc(${activeTabIndex * 33.333}% + 1.3px)`,
          }}
        />

        {tabs.map((tab) => {
          const isActive = phase === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setPhase(tab.id)}
              className={`relative z-10 px-5 py-2 text-xs md:text-sm font-semibold rounded-xl transition-colors duration-150 active:scale-[0.96] ${
                isActive
                  ? 'text-white drop-shadow-sm'
                  : 'text-white/50 hover:text-white/85'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. Session Progress Dots (Pomodoro cycle) */}
      {mode === 'pomodoro' && (
        <div className="flex items-center gap-2.5 mb-6" aria-label={`Cycle stage ${cycleCount} of 4`}>
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = idx < cycleCount;
            return (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ease-spring ${
                  isFilled
                    ? 'w-6 bg-primary shadow-[0_0_12px_var(--ring)]'
                    : 'w-2 bg-white/20'
                }`}
                title={`Cycle stage ${idx + 1} of 4`}
              />
            );
          })}
        </div>
      )}

      {/* 4. Giant Timer Readout with Smooth Digit Transitions */}
      <div className="relative flex items-center justify-center my-2">
        <h1 className="text-7xl sm:text-8xl md:text-9xl font-extrabold tracking-tight text-white drop-shadow-[0_12px_30px_rgba(0,0,0,0.8)] font-mono tabular-nums selection:bg-primary/30 flex items-center justify-center">
          {displayTime.split('').map((char, index) => (
            <DigitSlot key={index} char={char} />
          ))}
        </h1>

        {/* Quick +5 Min Extension Button */}
        {mode !== 'flow' && (
          <button
            onClick={() => extendTime(300)}
            className="absolute -right-16 md:-right-20 top-1/2 -translate-y-1/2 h-11 w-11 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full bg-white/[0.08] hover:bg-white/[0.16] active:scale-[0.96] text-white/70 hover:text-white border border-white/10 backdrop-blur-xl shadow-lg transition-[transform,background-color,color] duration-150 ease-spring group"
            title="Extend current session by 5 minutes"
            aria-label="Extend 5 minutes"
          >
            <Plus size={18} className="group-hover:rotate-90 transition-transform duration-200" />
          </button>
        )}
      </div>
    </div>
  );
};
