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
  Sparkles,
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
  onOpenGoalPlan: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  onOpenTodo,
  onOpenSounds,
  onOpenBrainDump,
  onOpenRank,
  onOpenStats,
  onOpenSettings,
  onOpenAuth,
  onOpenGoalPlan,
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
      {/* Left Dock: Tools & Drawers */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-black/40 backdrop-blur-2xl border border-white/10 shadow-2xl pointer-events-auto">
        {/* To-Do Drawer Trigger */}
        <button
          onClick={onOpenTodo}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all text-xs font-medium"
          title="To-Do & Tasks"
        >
          <CheckSquare size={17} />
          <span className="hidden sm:inline">Tasks</span>
        </button>

        {/* Ambient Sound Mixer Trigger */}
        <button
          onClick={onOpenSounds}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all text-xs font-medium"
          title="Ambient Sound Mixer"
        >
          <Volume2 size={17} />
          <span className="hidden sm:inline">Sounds</span>
        </button>

        {/* Brain Dump Drawer Trigger */}
        <button
          onClick={onOpenBrainDump}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all text-xs font-medium"
          title="Brain Dump (Ctrl/Cmd + J)"
        >
          <Brain size={17} />
          <span className="hidden sm:inline">Dump</span>
        </button>

        {/* AI Goal Planner Trigger */}
        <button
          onClick={onOpenGoalPlan}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-400/30 transition-all text-xs font-medium"
          title="AI Goal-Planning Assistant (Gemini)"
        >
          <Sparkles size={15} className="text-indigo-400" />
          <span className="hidden md:inline">AI Planner</span>
        </button>
      </div>

      {/* Right Dock: Rank, Streak, Stats & Profile */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-black/40 backdrop-blur-2xl border border-white/10 shadow-2xl pointer-events-auto">
        {/* Streak Flame */}
        <button
          onClick={onOpenRank}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 transition-all text-xs font-semibold"
          title={`Current Streak: ${currentStreak} days`}
        >
          <Flame size={16} className="text-amber-400 fill-amber-400/50" />
          <span>{currentStreak}d</span>
        </button>

        {/* Valorant Rank Badge Trigger */}
        <button
          onClick={onOpenRank}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border transition-all text-xs font-semibold"
          style={{
            backgroundColor: `${rankInfo.badgeColor}18`,
            borderColor: `${rankInfo.badgeColor}40`,
            color: rankInfo.badgeColor,
          }}
          title={`Rank: ${rankInfo.tier} ${rankInfo.tier === 'Radiant' ? '' : rankInfo.division} (${rankInfo.rpInDivision} RP)`}
        >
          <Shield size={16} style={{ color: rankInfo.badgeColor }} />
          <span>
            {rankInfo.tier} {rankInfo.tier === 'Radiant' ? '' : rankInfo.division}
          </span>
        </button>

        {/* Stats Trigger */}
        <button
          onClick={onOpenStats}
          className="p-2.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all"
          title="Study Analytics & Consistency Grid"
        >
          <BarChart3 size={17} />
        </button>

        {/* Settings Trigger */}
        <button
          onClick={onOpenSettings}
          className="p-2.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all"
          title="Themes, Audio Chimes & Preferences"
        >
          <Settings size={17} />
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={toggleFullscreen}
          className="p-2.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all"
          title="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>

        {/* Account / Cloud Sync Trigger */}
        <button
          onClick={onOpenAuth}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
            user
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'hover:bg-white/10 border-transparent text-white/70 hover:text-white'
          }`}
          title={user ? `Signed in as ${user.email}` : 'Sign in to sync across devices'}
        >
          <User size={16} />
          <span className="hidden sm:inline">{user ? 'Sync On' : 'Sign in'}</span>
        </button>
      </div>
    </footer>
  );
};
