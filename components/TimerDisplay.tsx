'use client';

import React, { useState } from 'react';
import { useTimerStore } from '../store/timerStore';
import { useSubjectStore } from '../store/subjectStore';
import { useTaskStore } from '../store/taskStore';
import { formatTime, TimerPhase } from '../lib/timer';
import { Plus, CheckCircle2, BookOpen } from 'lucide-react';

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

  return (
    <div className="flex flex-col items-center justify-center text-center select-none py-4">
      {/* 1. Subject Tag & Editable Focus Title */}
      <div className="flex flex-col items-center gap-1.5 mb-6 max-w-lg">
        {activeSubject && (
          <div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
            style={{
              backgroundColor: `${activeSubject.color}18`,
              borderColor: `${activeSubject.color}40`,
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
              className="bg-white/10 text-white text-center text-xl md:text-2xl font-medium px-4 py-1.5 rounded-2xl outline-none border border-white/20 backdrop-blur-md w-full max-w-md shadow-lg"
            />
          </form>
        ) : (
          <button
            onClick={() => {
              setInputVal(currentFocusTitle);
              setIsEditingTitle(true);
            }}
            className="group flex items-center gap-2 text-white/80 hover:text-white transition-all"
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

      {/* 2. Mode Tabs (FOCUS / SHORT BREAK / LONG BREAK) */}
      <div className="inline-flex p-1.5 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-xl mb-8">
        {(['focus', 'short_break', 'long_break'] as TimerPhase[]).map((tab) => {
          const isActive = phase === tab;
          const label =
            tab === 'focus' ? 'Focus' : tab === 'short_break' ? 'Short Break' : 'Long Break';

          return (
            <button
              key={tab}
              onClick={() => setPhase(tab)}
              className={`px-5 py-2 text-xs md:text-sm font-semibold rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-white/20 text-white shadow-lg backdrop-blur-md border border-white/20'
                  : 'text-white/50 hover:text-white/85 hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* 3. Session Progress Dots (0 to 4 in cycle) */}
      {mode === 'pomodoro' && (
        <div className="flex items-center gap-2.5 mb-6">
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = idx < cycleCount;
            return (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isFilled
                    ? 'w-6 bg-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.6)]'
                    : 'w-2 bg-white/20'
                }`}
                title={`Cycle stage ${idx + 1} of 4`}
              />
            );
          })}
        </div>
      )}

      {/* 4. Giant Timer Readout */}
      <div className="relative flex items-center justify-center my-2">
        <h1 className="text-7xl sm:text-8xl md:text-9xl font-extrabold tracking-tighter text-white drop-shadow-[0_10px_25px_rgba(0,0,0,0.7)] font-mono tabular-nums selection:bg-indigo-500/30">
          {displayTime}
        </h1>

        {/* Quick +5 Min Extension Button */}
        {mode !== 'flow' && (
          <button
            onClick={() => extendTime(300)}
            className="absolute -right-16 md:-right-20 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white border border-white/10 backdrop-blur-md shadow-lg transition-all active:scale-95 group"
            title="Extend current session by 5 minutes"
          >
            <Plus size={18} className="group-hover:rotate-90 transition-transform duration-200" />
            <span className="sr-only">Extend 5 minutes</span>
          </button>
        )}
      </div>
    </div>
  );
};
