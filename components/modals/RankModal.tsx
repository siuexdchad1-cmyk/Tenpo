'use client';

import React from 'react';
import { Modal } from '../ui/Modal';
import { Progress } from '../ui/Progress';
import { useRankStore } from '../../store/rankStore';
import { Shield, Flame, TrendingUp, Sparkles, AlertCircle, Award, Star } from 'lucide-react';

interface RankModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RankModal: React.FC<RankModalProps> = ({ isOpen, onClose }) => {
  const { totalRp, currentStreak, longestStreak, history, logs, getRankInfo, getWeeklyStats } =
    useRankStore();

  const rankInfo = getRankInfo();
  const weeklyStats = getWeeklyStats();

  // SVG Chart points calculation for 30-day net-additive cumulative history
  const chartHeight = 110;
  const chartWidth = 460;
  const historyData = history.length > 0 ? history : [{ date: 'Today', rp: totalRp }];
  const maxRp = Math.max(...historyData.map((d) => d.rp), 100);
  const minRp = Math.min(...historyData.map((d) => d.rp), 0);

  const points = historyData
    .map((item, index) => {
      const x = (index / Math.max(1, historyData.length - 1)) * (chartWidth - 40) + 20;
      const y =
        chartHeight -
        ((item.rp - minRp) / Math.max(1, maxRp - minRp)) * (chartHeight - 30) -
        15;
      return `${x},${y}`;
    })
    .join(' ');

  const isApex = ['Master', 'Grandmaster', 'Challenger'].includes(rankInfo.tier);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Competitive Study Rank" maxWidth="max-w-xl">
      <div className="flex flex-col gap-5 text-foreground">
        {/* 1. League-Style Rank Header Card with Restrained Glow */}
        <div
          className="relative overflow-hidden p-4 sm:p-6 rounded-2xl sm:rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl transition-[box-shadow,border-color] duration-500"
          style={{
            backgroundColor: `${rankInfo.badgeColor}12`,
            borderColor: `${rankInfo.badgeColor}40`,
            boxShadow: `0 0 35px ${rankInfo.glowColor}`,
          }}
        >
          {/* Rank Badge & Tier */}
          <div className="flex items-center gap-3 sm:gap-4 z-10">
            <div
              className="p-3 sm:p-4 rounded-2xl border shadow-xl flex items-center justify-center relative animate-badge-pulse shrink-0"
              style={{
                backgroundColor: `${rankInfo.badgeColor}25`,
                borderColor: `${rankInfo.badgeColor}60`,
              }}
            >
              <Shield size={32} className="sm:w-9 sm:h-9" style={{ color: rankInfo.badgeColor }} />
              <span className="absolute -bottom-1 -right-1 text-[10px] font-black px-1.5 py-0.5 rounded-full bg-black text-white border border-white/20 flex items-center justify-center">
                {isApex ? <Star size={10} className="fill-amber-400 text-amber-400" /> : rankInfo.divisionRoman}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-bold tracking-wide" style={{ color: rankInfo.badgeColor }}>
                {rankInfo.tier.toUpperCase()} {rankInfo.divisionRoman}
              </span>
              <span className="text-[11px] sm:text-xs text-foreground/60 font-light tabular-nums">
                {Math.round(rankInfo.totalRp)} Total Rank Rating (RP) • League System
              </span>
            </div>
          </div>

          {/* Study Consistency Streak */}
          <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-start gap-1.5 z-10 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
              <Flame size={16} className="fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium tabular-nums">{currentStreak} Day Streak</span>
            </div>
            <span className="text-[10px] text-foreground/40 font-light tabular-nums">
              Longest: {longestStreak}d
            </span>
          </div>
        </div>

        {/* 2. Clear Weekly Point Breakdown Summary */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
              <Sparkles size={14} className="text-primary" />
              <span>Weekly Performance Breakdown</span>
            </div>
            <span className="text-[10px] text-foreground/40 font-light">Past 7 Days</span>
          </div>

          {/* Spec breakdown quote string */}
          <p className="text-xs text-foreground/85 font-mono leading-relaxed bg-black/30 p-3 rounded-xl border border-white/5">
            {weeklyStats.formattedSummary}
          </p>

          {/* Quick Stat Chips */}
          <div className="grid grid-cols-4 gap-2 pt-1 text-[11px]">
            <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col">
              <span className="text-foreground/40 text-[10px]">Base Focus</span>
              <span className="font-semibold text-emerald-400 font-mono tabular-nums">
                +{weeklyStats.basePoints}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col">
              <span className="text-foreground/40 text-[10px]">Quality Efficiency</span>
              <span className="font-semibold text-cyan-400 font-mono tabular-nums">
                +{weeklyStats.efficiencyBonus}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col">
              <span className="text-foreground/40 text-[10px]">Daily Goal Bonus</span>
              <span className="font-semibold text-amber-400 font-mono tabular-nums">
                +{weeklyStats.goalBonus}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col">
              <span className="text-foreground/40 text-[10px]">Missed Commitments</span>
              <span
                className={`font-semibold font-mono tabular-nums ${
                  weeklyStats.penalties > 0 ? 'text-rose-400' : 'text-foreground/40'
                }`}
              >
                {weeklyStats.penalties > 0 ? `-${weeklyStats.penalties}` : '0'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. RP Progress to Next Division / Tier */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-foreground/60">
              {isApex ? 'Endgame Apex Progression' : 'Division Progression'}
            </span>
            <span className="font-mono text-foreground/90 font-semibold tabular-nums">
              {isApex ? `${rankInfo.rpInDivision} RP` : `${rankInfo.rpInDivision} / 100 RP`}
            </span>
          </div>

          <Progress
            value={rankInfo.progressPercent}
            max={100}
            barColor={rankInfo.badgeColor}
            glow
            className="h-3"
          />

          <span className="text-[11px] text-foreground/40 tabular-nums">
            {isApex ? (
              rankInfo.tier === 'Challenger'
                ? 'Highest Rank reached. Continue studying to top the leaderboard!'
                : `Earn +${rankInfo.nextRankThreshold} RP to reach the next tier`
            ) : (
              `Earn +${rankInfo.nextRankThreshold} RP to advance to ${
                rankInfo.division === 1 ? 'the next tier' : `Division ${DIVISION_ROMANS_NEXT[rankInfo.divisionRoman] || 'Next'}`
              }`
            )}
          </span>
        </div>

        {/* 4. 30-Day Cumulative Net-Additive Line Chart */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
              <TrendingUp size={15} className="text-primary" />
              <span>30-Day RP Trajectory (Net-Additive Curve)</span>
            </div>
            <span className="text-[10px] text-foreground/40 font-light">Cumulative study output</span>
          </div>

          <div className="w-full overflow-x-auto py-2">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-28 overflow-visible">
              <polyline
                fill="none"
                stroke={rankInfo.badgeColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
              {historyData.map((item, index) => {
                const x =
                  (index / Math.max(1, historyData.length - 1)) * (chartWidth - 40) + 20;
                const y =
                  chartHeight -
                  ((item.rp - minRp) / Math.max(1, maxRp - minRp)) * (chartHeight - 30) -
                  15;
                return (
                  <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r="3.5"
                    fill={rankInfo.badgeColor}
                    stroke="#0d1117"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* 5. RP Audit Events Log */}
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
            Recent RP Events & Audit Logs
          </span>

          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <span className="text-xs text-foreground/40 text-center py-4 font-light">
                No RP events recorded yet.
              </span>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-card/40 border border-border text-xs"
                >
                  <div className="flex flex-col max-w-[75%]">
                    <span className="text-foreground/80 font-medium truncate">{log.reason}</span>
                    <span className="text-[10px] text-foreground/40 font-light font-mono tabular-nums">
                      {log.date}
                    </span>
                  </div>

                  <span
                    className={`font-mono tabular-nums font-bold ${
                      log.deltaRp > 0
                        ? 'text-emerald-400'
                        : log.deltaRp < 0
                        ? 'text-destructive'
                        : 'text-foreground/50'
                    }`}
                  >
                    {log.deltaRp > 0 ? `+${log.deltaRp}` : log.deltaRp} RP
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

const DIVISION_ROMANS_NEXT: Record<string, string> = {
  IV: 'III',
  III: 'II',
  II: 'I',
};
