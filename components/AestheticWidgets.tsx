'use client';

import React from 'react';
import { useRankStore } from '../store/rankStore';
import { useSoundStore } from '../store/soundStore';
import { useTimerStore } from '../store/timerStore';
import { useSettingsStore } from '../store/settingsStore';
import {
  Calendar as CalendarIcon,
  Flame,
  Volume2,
  VolumeX,
  Target,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface AestheticWidgetsProps {
  onOpenSounds: () => void;
  onOpenTodo: () => void;
  onOpenRank: () => void;
}

export const AestheticWidgets: React.FC<AestheticWidgetsProps> = ({
  onOpenSounds,
  onOpenTodo,
  onOpenRank,
}) => {
  const { currentStreak, dailyGoalMinutes, todayMinutesStudied, getRankInfo } = useRankStore();
  const { masterVolume, isMuted, toggleMuteAll, activeMusicTrack } = useSoundStore();
  const { currentFocusTitle } = useTimerStore();

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const rankInfo = getRankInfo();

  // Current calendar details
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonthIndex = today.getMonth();
  const currentDayOfMonth = today.getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // Days in month calculation
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
  const firstDayWeekday = new Date(currentYear, currentMonthIndex, 1).getDay();

  const progressPercent = Math.min(100, Math.round((todayMinutesStudied / (dailyGoalMinutes || 60)) * 100));

  if (!mounted) {
    return (
      <aside
        aria-label="Aesthetic Widgets"
        className="hidden xl:flex flex-col gap-3.5 w-64 absolute left-8 top-20 bottom-24 z-20 pointer-events-none opacity-0"
      />
    );
  }

  return (
    <aside
      aria-label="Aesthetic Widgets"
      className="hidden xl:flex flex-col gap-3.5 w-64 absolute left-8 top-20 bottom-24 z-20 pointer-events-none select-none overflow-y-auto pr-1"
    >
      {/* 1. Minimal Calendar Widget (Exact iPadOS aesthetic from user images) */}
      <div className="p-3.5 rounded-2xl bg-black/35 hover:bg-black/50 border border-white/10 backdrop-blur-xl shadow-xl transition-all pointer-events-auto flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
            <CalendarIcon size={13} className="text-primary" />
            <span>{monthNames[currentMonthIndex]}</span>
          </div>
          <span className="text-[10px] font-mono text-white/50">{currentYear}</span>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
          {daysOfWeek.map((d, i) => (
            <span key={i} className="text-white/40 font-medium py-0.5">
              {d}
            </span>
          ))}

          {/* Empty spacer cells before 1st day */}
          {Array.from({ length: firstDayWeekday }).map((_, i) => (
            <span key={`empty-${i}`} className="py-0.5" />
          ))}

          {/* Days of current month */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const isToday = dayNum === currentDayOfMonth;
            return (
              <span
                key={dayNum}
                className={`py-0.5 rounded-md font-mono transition-all ${
                  isToday
                    ? 'bg-primary text-primary-foreground font-black shadow-sm ring-1 ring-primary/50'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {dayNum}
              </span>
            );
          })}
        </div>
      </div>

      {/* 2. Daily Goal & Streak Progress Mini-Card */}
      <div
        onClick={onOpenRank}
        role="button"
        tabIndex={0}
        className="p-3.5 rounded-2xl bg-black/35 hover:bg-black/50 border border-white/10 backdrop-blur-xl shadow-xl transition-all pointer-events-auto cursor-pointer flex flex-col gap-2 group active:scale-[0.98]"
        title="Click to view full rank & stats"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
            <Flame size={14} className="text-amber-400 fill-amber-400/40" />
            <span>{currentStreak} Day Streak</span>
          </div>
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
            style={{
              backgroundColor: `${rankInfo.badgeColor}20`,
              borderColor: `${rankInfo.badgeColor}40`,
              color: rankInfo.badgeColor,
            }}
          >
            {rankInfo.tier} {rankInfo.divisionRoman}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[11px] text-white/70">
            <span>Daily Focus Goal</span>
            <span className="font-mono text-white/90 tabular-nums">
              {todayMinutesStudied} / {dailyGoalMinutes}m
            </span>
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500 shadow-[0_0_8px_var(--primary)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Ambient Audio / Music Mini-Controller */}
      <div className="p-3.5 rounded-2xl bg-black/35 hover:bg-black/50 border border-white/10 backdrop-blur-xl shadow-xl transition-all pointer-events-auto flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
            <Volume2 size={13} className="text-primary" />
            <span>Soundscape</span>
          </div>
          <button
            onClick={toggleMuteAll}
            className={`p-1 rounded-md text-xs transition-colors ${
              isMuted ? 'text-rose-400 bg-rose-500/15' : 'text-white/60 hover:text-white'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <span className="text-white/60 truncate max-w-[130px]">
            {isMuted ? 'Muted' : `Volume: ${Math.round(masterVolume * 100)}%`}
          </span>
          <button
            onClick={onOpenSounds}
            className="text-[10px] text-primary hover:underline"
          >
            Mixer →
          </button>
        </div>
      </div>

      {/* 4. Active Task Mini-Card */}
      <div
        onClick={onOpenTodo}
        role="button"
        tabIndex={0}
        className="p-3.5 rounded-2xl bg-black/35 hover:bg-black/50 border border-white/10 backdrop-blur-xl shadow-xl transition-all pointer-events-auto cursor-pointer flex flex-col gap-1.5 group active:scale-[0.98]"
        title="Open task checklist"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
            <Target size={13} className="text-amber-400" />
            <span>Active Focus</span>
          </div>
          <span className="text-[10px] text-white/40 group-hover:text-primary transition-colors">
            Tasks →
          </span>
        </div>
        <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
          {currentFocusTitle || 'Deep Study Session'}
        </p>
      </div>
    </aside>
  );
};
