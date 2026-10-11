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
  Palette,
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
  onOpenThemes?: () => void;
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
  onOpenThemes,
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
    <>
      {/* 1. Desktop Dual Floating Docks (Hidden on mobile) */}
      <footer className="fixed bottom-6 left-0 right-0 z-40 hidden md:flex items-center justify-between px-6 pointer-events-none">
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

        {/* Right Dock: Rank, Streak, Stats & Profile */}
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

          {/* Theme & Wallpapers Studio */}
          {onOpenThemes && (
            <button
              onClick={onOpenThemes}
              className="h-10 w-10 min-w-[40px] rounded-full inline-flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Wallpaper & Theme Studio"
              aria-label="Theme studio"
            >
              <Palette size={18} />
            </button>
          )}

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="h-10 w-10 min-w-[40px] rounded-full inline-flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] active:scale-95 text-foreground/80 hover:text-foreground border border-white/10 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="Audio Chimes, Goals & Preferences"
            aria-label="Settings"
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
            className={`h-10 px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-medium leading-none border active:scale-95 transition-[transform,background-color,border-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer ${
              user
                ? 'bg-primary/20 border-primary/40 text-primary shadow-sm'
                : 'bg-white/[0.04] hover:bg-white/[0.1] border-white/10 text-foreground/80 hover:text-foreground'
            }`}
            title={user ? `Signed in as ${user.displayName} (${user.email || 'Local'})` : 'Sign in to sync across devices'}
          >
            {user ? (
              user.avatar?.startsWith('http') ? (
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  className="w-5 h-5 rounded-full object-cover border border-primary/50 shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-primary/30 text-primary flex items-center justify-center text-[10px] font-bold border border-primary/50">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
              )
            ) : (
              <User size={16} />
            )}
            <span className="hidden sm:inline font-medium">
              {user ? user.displayName : 'Account'}
            </span>
            {user && (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  user.isCloudSynced ? 'bg-emerald-400' : 'bg-primary'
                } animate-pulse`}
              />
            )}
          </button>
        </div>
      </footer>

      {/* 2. Mobile Thumb-Optimized Bottom Bar (Hidden on desktop) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden items-center justify-around bg-[#090c13]/92 backdrop-blur-2xl border-t border-white/10 px-1 pt-1.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.8)] pointer-events-auto select-none"
      >
        {/* Tasks Button */}
        <button
          onClick={onOpenTodo}
          className="flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[44px] rounded-xl text-foreground/70 hover:text-foreground active:text-primary active:scale-90 active:bg-white/[0.06] transition-[transform,color,background-color] duration-100 ease-out"
          aria-label="Tasks"
        >
          <CheckSquare size={19} />
          <span className="text-[10px] font-medium leading-none tracking-tight">Tasks</span>
        </button>

        {/* Ambient Sounds Button */}
        <button
          onClick={onOpenSounds}
          className="flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[44px] rounded-xl text-foreground/70 hover:text-foreground active:text-primary active:scale-90 active:bg-white/[0.06] transition-[transform,color,background-color] duration-100 ease-out"
          aria-label="Ambient Sounds"
        >
          <Volume2 size={19} />
          <span className="text-[10px] font-medium leading-none tracking-tight">Sounds</span>
        </button>

        {/* Brain Dump Button */}
        <button
          onClick={onOpenBrainDump}
          className="flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[44px] rounded-xl text-foreground/70 hover:text-foreground active:text-primary active:scale-90 active:bg-white/[0.06] transition-[transform,color,background-color] duration-100 ease-out"
          aria-label="Brain Dump"
        >
          <Brain size={19} />
          <span className="text-[10px] font-medium leading-none tracking-tight">Dump</span>
        </button>

        {/* Rank & Streak Button */}
        <button
          onClick={onOpenRank}
          className="flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[44px] rounded-xl text-foreground/70 hover:text-foreground active:text-primary active:scale-90 active:bg-white/[0.06] transition-[transform,color,background-color] duration-100 ease-out relative"
          aria-label={`Rank: ${rankInfo.tier}`}
        >
          <div className="relative flex items-center justify-center">
            <Shield size={19} style={{ color: rankInfo.badgeColor }} />
            {currentStreak > 0 && (
              <span className="absolute -top-1 -right-2 text-[9px] font-black px-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 leading-none">
                {currentStreak}d
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium leading-none tracking-tight truncate max-w-[50px]">
            {rankInfo.tier}
          </span>
        </button>

        {/* Study Analytics Button */}
        <button
          onClick={onOpenStats}
          className="flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[44px] rounded-xl text-foreground/70 hover:text-foreground active:text-primary active:scale-90 active:bg-white/[0.06] transition-[transform,color,background-color] duration-100 ease-out"
          aria-label="Stats & Analytics"
        >
          <BarChart3 size={19} />
          <span className="text-[10px] font-medium leading-none tracking-tight">Stats</span>
        </button>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[44px] rounded-xl text-foreground/70 hover:text-foreground active:text-primary active:scale-90 active:bg-white/[0.06] transition-[transform,color,background-color] duration-100 ease-out"
          aria-label="Settings"
        >
          <Settings size={19} />
          <span className="text-[10px] font-medium leading-none tracking-tight">Settings</span>
        </button>

        {/* Account Button */}
        <button
          onClick={onOpenAuth}
          className="flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[44px] rounded-xl text-foreground/70 hover:text-foreground active:text-primary active:scale-90 active:bg-white/[0.06] transition-[transform,color,background-color] duration-100 ease-out"
          aria-label={user ? user.displayName : 'Account'}
        >
          {user ? (
            user.avatar?.startsWith('http') ? (
              <img
                src={user.avatar}
                alt={user.displayName}
                className="w-5 h-5 rounded-full object-cover border border-primary/50 shrink-0"
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-primary/25 border border-primary/50 text-primary flex items-center justify-center text-[10px] font-bold">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            )
          ) : (
            <User size={19} />
          )}
          <span className="text-[10px] font-medium leading-none tracking-tight truncate max-w-[48px]">
            {user ? user.displayName : 'Account'}
          </span>
        </button>
      </nav>
    </>
  );
};
