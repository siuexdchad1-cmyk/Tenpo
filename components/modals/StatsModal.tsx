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

  // Shading helper for GitHub grid
  const getGridColor = (minutes: number) => {
    if (minutes === 0) return 'bg-white/5 border-white/5';
    if (minutes < 25) return 'bg-indigo-950 border-indigo-800';
    if (minutes < 60) return 'bg-indigo-700 border-indigo-600';
    if (minutes < 120) return 'bg-indigo-500 border-indigo-400';
    return 'bg-emerald-400 border-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.4)]';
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
      <div className="flex flex-col gap-6 text-white">
        {/* Timeframe Selector */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10">
            {(['today', 'week', 'all'] as ('today' | 'week' | 'all')[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setTimeframe(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  timeframe === tab
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {tab === 'all' ? 'All Time' : tab === 'week' ? 'Past 7 Days' : 'Today'}
              </button>
            ))}
          </div>

          <span className="text-xs text-white/40">
            {filteredSessions.length} sessions logged
          </span>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-white/50">
              <Clock size={14} className="text-indigo-400" />
              <span>Time Studied</span>
            </div>
            <span className="text-2xl font-black text-white">{totalStudyHours} hrs</span>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-white/50">
              <BarChart3 size={14} className="text-emerald-400" />
              <span>Focus Blocks</span>
            </div>
            <span className="text-2xl font-black text-white">{completedFocusSessions}</span>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-white/50">
              <Flame size={14} className="text-amber-400" />
              <span>Consistency</span>
            </div>
            <span className="text-2xl font-black text-white">{currentStreak}d Streak</span>
          </div>
        </div>

        {/* 90-Day GitHub Consistency Grid */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white/80">
              <Calendar size={15} className="text-indigo-400" />
              <span>90-Day Consistency Heatmap</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-white/40">
              <span>Less</span>
              <span className="w-2.5 h-2.5 rounded bg-white/10" />
              <span className="w-2.5 h-2.5 rounded bg-indigo-700" />
              <span className="w-2.5 h-2.5 rounded bg-indigo-500" />
              <span className="w-2.5 h-2.5 rounded bg-emerald-400" />
              <span>More</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 py-1">
            {daysGrid.map((day) => (
              <div
                key={day.dateStr}
                className={`w-3.5 h-3.5 rounded-sm border transition-all ${getGridColor(
                  day.minutes
                )}`}
                title={`${day.dateStr}: ${day.minutes} minutes focused`}
              />
            ))}
          </div>
        </div>

        {/* Subject Breakdown Distribution */}
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">
            Subject Distribution
          </span>

          {Object.keys(subjectTimeMap).length === 0 ? (
            <span className="text-xs text-white/40 text-center py-2">
              No subject study logs in this timeframe.
            </span>
          ) : (
            <div className="flex flex-col gap-2">
              {Object.entries(subjectTimeMap).map(([subId, sec]) => {
                const sub = subjects.find((s) => s.id === subId);
                const name = sub ? sub.name : 'Untagged Sessions';
                const color = sub ? sub.color : '#6b7280';
                const percentage =
                  totalStudySec > 0 ? Math.round((sec / totalStudySec) * 100) : 0;
                const hours = (sec / 3600).toFixed(1);

                return (
                  <div key={subId} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                        <span className="text-white/85 font-medium">{name}</span>
                      </div>
                      <span className="text-white/50 font-mono">
                        {hours}h ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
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
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/10 transition-all"
            >
              <FileSpreadsheet size={14} className="text-emerald-400" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/10 transition-all"
            >
              <Download size={14} className="text-indigo-400" />
              <span>Backup JSON</span>
            </button>
          </div>

          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-medium border border-white/10 cursor-pointer transition-all">
            <Upload size={14} />
            <span>Restore Backup</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>
        </div>
      </div>
    </Modal>
  );
};
