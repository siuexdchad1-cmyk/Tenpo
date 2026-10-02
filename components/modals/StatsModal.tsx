'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useTimerStore } from '../../store/timerStore';
import { useSubjectStore } from '../../store/subjectStore';
import { useRankStore } from '../../store/rankStore';
import {
  BarChart3,
  Calendar,
  Download,
  Upload,
  FileSpreadsheet,
  Clock,
  Flame,
  Award,
} from 'lucide-react';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose }) => {
  const { sessions, setSessions } = useTimerStore();
  const { subjects, setSubjects } = useSubjectStore();
  const { totalRp, currentStreak } = useRankStore();

  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'all'>('week');

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Filter sessions by timeframe
  const filteredSessions = sessions.filter((s) => {
    if (timeframe === 'today') return s.startedAt.startsWith(todayStr);
    if (timeframe === 'week') return new Date(s.startedAt) >= oneWeekAgo;
    return true;
  });

  const totalStudySec = filteredSessions.reduce((acc, curr) => acc + curr.durationSec, 0);
  const totalStudyHours = (totalStudySec / 3600).toFixed(1);
  const completedFocusSessions = filteredSessions.filter((s) => s.completed).length;

  // Subject breakdown distribution
  const subjectTimeMap: Record<string, number> = {};
  filteredSessions.forEach((sess) => {
    const subId = sess.subjectId || 'unassigned';
    subjectTimeMap[subId] = (subjectTimeMap[subId] || 0) + sess.durationSec;
  });

  // 90-day GitHub-style consistency grid
  const daysGrid: { dateStr: string; minutes: number }[] = [];
  for (let i = 89; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dStr = d.toISOString().split('T')[0];
    const daySec = sessions
      .filter((s) => s.startedAt.startsWith(dStr))
      .reduce((acc, curr) => acc + curr.durationSec, 0);

    daysGrid.push({
      dateStr: dStr,
      minutes: Math.round(daySec / 60),
    });
  }

  // Shading helper for consistency grid in Ember Gold palette
  const getGridColor = (minutes: number) => {
    if (minutes === 0) return 'bg-white/[0.04] border-white/5';
    if (minutes < 25) return 'bg-primary/20 border-primary/30';
    if (minutes < 60) return 'bg-primary/45 border-primary/55';
    if (minutes < 120) return 'bg-primary/75 border-primary/85';
    return 'bg-primary border-primary shadow-[0_0_8px_rgba(230,165,40,0.5)]';
  };

  // 1. JSON Backup Export
  const handleExportJSON = () => {
    const data = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      sessions,
      subjects,
      rank: useRankStore.getState(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tenpo-backup-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 2. CSV Session Export
  const handleExportCSV = () => {
    const headers = ['Session ID', 'Started At', 'Mode', 'Duration (Minutes)', 'Subject Name'];
    const rows = sessions.map((sess) => {
      const subject = subjects.find((s) => s.id === sess.subjectId);
      return [
        sess.id,
        sess.startedAt,
        sess.mode,
        Math.round(sess.durationSec / 60),
        subject ? `"${subject.name.replace(/"/g, '""')}"` : 'None',
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tenpo-sessions-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 3. JSON Backup Import
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.sessions) setSessions(parsed.sessions);
        if (parsed.subjects) setSubjects(parsed.subjects);
        if (parsed.rank) useRankStore.getState().setRankState(parsed.rank);
        alert('Data successfully restored from backup!');
      } catch (err) {
        alert('Failed to parse backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Study Analytics & Data" maxWidth="max-w-2xl">
      <div className="flex flex-col gap-6 text-foreground">
        {/* Timeframe Selector */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-card/60 border border-border">
            {(['today', 'week', 'all'] as ('today' | 'week' | 'all')[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setTimeframe(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-[background-color,color,box-shadow,transform] duration-150 ease-spring active:scale-[0.96] ${
                  timeframe === tab
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                {tab === 'all' ? 'All Time' : tab === 'week' ? 'Past 7 Days' : 'Today'}
              </button>
            ))}
          </div>

          <span className="text-xs text-foreground/40 font-light font-mono tabular-nums">
            {filteredSessions.length} sessions logged
          </span>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-card/50 border border-border flex flex-col gap-0.5 sm:gap-1">
            <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-foreground/50">
              <Clock size={12} className="text-primary shrink-0 sm:w-3.5 sm:h-3.5" />
              <span className="truncate">Time</span>
            </div>
            <span className="text-lg sm:text-2xl font-black text-foreground tabular-nums truncate">{totalStudyHours}h</span>
          </div>

          <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-card/50 border border-border flex flex-col gap-0.5 sm:gap-1">
            <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-foreground/50">
              <BarChart3 size={12} className="text-primary shrink-0 sm:w-3.5 sm:h-3.5" />
              <span className="truncate">Blocks</span>
            </div>
            <span className="text-lg sm:text-2xl font-black text-foreground tabular-nums">{completedFocusSessions}</span>
          </div>

          <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-card/50 border border-border flex flex-col gap-0.5 sm:gap-1">
            <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-foreground/50">
              <Flame size={12} className="text-amber-400 shrink-0 sm:w-3.5 sm:h-3.5" />
              <span className="truncate">Streak</span>
            </div>
            <span className="text-lg sm:text-2xl font-black text-foreground tabular-nums">{currentStreak}d</span>
          </div>
        </div>

        {/* 90-Day Consistency Heatmap */}
        <div className="p-3 sm:p-4 rounded-2xl bg-card/50 border border-border flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
              <Calendar size={15} className="text-primary" />
              <span className="truncate">90-Day Consistency</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] text-foreground/40 font-light">
              <span>Less</span>
              <span className="w-2.5 h-2.5 rounded-sm bg-white/5 border border-white/5" />
              <span className="w-2.5 h-2.5 rounded-sm bg-primary/20 border border-primary/30" />
              <span className="w-2.5 h-2.5 rounded-sm bg-primary/45 border border-primary/55" />
              <span className="w-2.5 h-2.5 rounded-sm bg-primary/75 border border-primary/85" />
              <span className="w-2.5 h-2.5 rounded-sm bg-primary border border-primary" />
              <span>More</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 sm:gap-1.5 py-1 max-h-36 sm:max-h-none overflow-y-auto">
            {daysGrid.map((day) => (
              <div
                key={day.dateStr}
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-sm border transition-colors duration-150 ${getGridColor(
                  day.minutes
                )}`}
                title={`${day.dateStr}: ${day.minutes} minutes focused`}
              />
            ))}
          </div>
        </div>

        {/* Subject Breakdown Distribution */}
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
            Subject Distribution
          </span>

          {Object.keys(subjectTimeMap).length === 0 ? (
            <span className="text-xs text-foreground/40 text-center py-2 font-light">
              No subject study logs in this timeframe.
            </span>
          ) : (
            <div className="flex flex-col gap-2.5">
              {Object.entries(subjectTimeMap).map(([subId, sec]) => {
                const sub = subjects.find((s) => s.id === subId);
                const name = sub ? sub.name : 'Untagged Sessions';
                const color = sub ? sub.color : 'oklch(0.78 0.16 75)';
                const percentage =
                  totalStudySec > 0 ? Math.round((sec / totalStudySec) * 100) : 0;
                const hours = (sec / 3600).toFixed(1);

                return (
                  <div key={subId} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                        <span className="text-foreground/85 font-medium truncate">{name}</span>
                      </div>
                      <span className="text-foreground/50 font-mono tabular-nums shrink-0 ml-2">
                        {hours}h ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-300 ease-spring"
                        style={{ width: `${percentage}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Data Portability (Export / Import) */}
        <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-card/60 hover:bg-card text-foreground text-xs font-medium border border-border active:scale-[0.96] transition-[transform,background-color,border-color] duration-150 ease-spring"
            >
              <FileSpreadsheet size={14} className="text-primary" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleExportJSON}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-card/60 hover:bg-card text-foreground text-xs font-medium border border-border active:scale-[0.96] transition-[transform,background-color,border-color] duration-150 ease-spring"
            >
              <Download size={14} className="text-primary" />
              <span>Backup JSON</span>
            </button>
          </div>

          <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-card/40 hover:bg-card/70 text-foreground/70 hover:text-foreground text-xs font-medium border border-border cursor-pointer active:scale-[0.96] transition-[transform,background-color,border-color,color] duration-150 ease-spring">
            <Upload size={14} />
            <span>Restore Backup</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>
        </div>
      </div>
    </Modal>
  );
};
