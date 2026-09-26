'use client';

import React from 'react';
import {
  CheckSquare,
  Volume2,
  Brain,
  Flame,
  Shield,
  BarChart3,
  Settings,
  Maximize2,
  Minimize2,
  User,
} from 'lucide-react';
import { useRankStore } from '../store/rankStore';
import { useAuthStore } from '../store/authStore';

interface BottomNavProps {
  onOpenTodo: () => void;
  onOpenSounds: () => void;
  onOpenBrainDump: () => void;
  onOpenRank: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onOpenAuth: () => void;
  onOpenGoalPlan?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  onOpenTodo,
  onOpenSounds,
  onOpenBrainDump,
  onOpenRank,
  onOpenStats,
  onOpenSettings,
  onOpenAuth,
}) => {
  const { currentStreak, getRankInfo } = useRankStore();
  const { user } = useAuthStore();
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const rankInfo = getRankInfo();

  const toggleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  return (
    <footer className="fixed bottom-6 left-0 right-0 z-40 flex items-center justify-between px-6 pointer-events-none">
      {/* Left Dock: Core Study Tools (Tasks, Ambient Sounds, Brain Dump) */}
      <div className="flex items-center gap-2 p-1.5 rounded-full bg-black/50 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-black/80 pointer-events-auto">
        {/* To-Do Drawer Trigger */}
        <button
          onClick={onOpenTodo}
          className="h-10 px-3.5 rounded-full inline-flex items-center gap-2 bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring text-xs font-medium leading-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="To-Do & Tasks"
        >
          <CheckSquare size={18} />
          <span className="hidden sm:inline">Tasks</span>
        </button>

        {/* Ambient Sound Mixer Trigger */}
        <button
          onClick={onOpenSounds}
          className="h-10 px-3.5 rounded-full inline-flex items-center gap-2 bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring text-xs font-medium leading-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Ambient Sound Mixer"
        >
          <Volume2 size={18} />
          <span className="hidden sm:inline">Sounds</span>
        </button>

        {/* Brain Dump Drawer Trigger */}
        <button
          onClick={onOpenBrainDump}
          className="h-10 px-3.5 rounded-full inline-flex items-center gap-2 bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring text-xs font-medium leading-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Brain Dump (Ctrl/Cmd + J)"
        >
          <Brain size={18} />
          <span className="hidden sm:inline">Dump</span>
          <kbd className="hidden md:inline-flex items-center text-[10px] px-1 py-0.5 rounded bg-white/10 text-foreground/45 font-mono font-light leading-none">⌘J</kbd>
        </button>
      </div>

      {/* Right Dock: Rank, Streak, Stats & Profile (Exact matching h-10 rounded-full pills) */}
      <div className="flex items-center gap-2 p-1.5 rounded-full bg-black/50 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-black/80 pointer-events-auto">
        {/* Streak Flame */}
        <button
          onClick={onOpenRank}
          className="h-10 px-3.5 rounded-full inline-flex items-center gap-2 bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring text-xs font-light tabular-nums leading-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title={`Current Streak: ${currentStreak} days`}
        >
          <Flame size={18} className="text-amber-400 fill-amber-400/40" />
          <span>{currentStreak}d</span>
        </button>

        {/* League Rank Badge Trigger */}
        <button
          onClick={onOpenRank}
          className="h-10 px-3.5 rounded-full inline-flex items-center gap-2 bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring text-xs font-medium leading-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title={`Rank: ${rankInfo.tier} ${rankInfo.divisionRoman} (${rankInfo.rpInDivision} RP)`}
        >
          <Shield size={18} style={{ color: rankInfo.badgeColor }} />
          <span>
            {rankInfo.tier} {rankInfo.divisionRoman}
          </span>
        </button>

        {/* Stats Trigger */}
        <button
          onClick={onOpenStats}
          className="h-10 w-10 min-w-[40px] rounded-full inline-flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Study Analytics & Consistency Grid"
          aria-label="View study analytics"
        >
          <BarChart3 size={18} />
        </button>

        {/* Settings Trigger */}
        <button
          onClick={onOpenSettings}
          className="h-10 w-10 min-w-[40px] rounded-full inline-flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Themes, Audio Chimes & Preferences"
          aria-label="Settings and themes"
        >
          <Settings size={18} />
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={toggleFullscreen}
          className="h-10 w-10 min-w-[40px] rounded-full inline-flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Toggle Fullscreen"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>

        {/* Account / Cloud Sync Trigger */}
        <button
          onClick={onOpenAuth}
          className={`h-10 px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-medium leading-none border active:scale-95 transition-[transform,background-color,border-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            user
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-white/[0.04] hover:bg-white/[0.1] border-white/10 text-foreground/80 hover:text-foreground'
          }`}
          title={user ? `Signed in as ${user.email}` : 'Sign in to sync across devices'}
        >
          <User size={18} />
          <span className="hidden sm:inline">{user ? 'Synced' : 'Sign In'}</span>
        </button>
      </div>
    </footer>
  );
};
