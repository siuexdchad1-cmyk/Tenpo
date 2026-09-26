'use client';

import React from 'react';
import { Modal } from '../ui/Modal';
import { Progress } from '../ui/Progress';
import { useRankStore } from '../../store/rankStore';
import { Shield, Flame, Award, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';

interface RankModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RankModal: React.FC<RankModalProps> = ({ isOpen, onClose }) => {
  const { totalRp, currentStreak, longestStreak, restTokens, history, logs, getRankInfo } =
    useRankStore();

  const rankInfo = getRankInfo();

  // SVG Chart points calculation for 30-day history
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

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Competitive Study Rank" maxWidth="max-w-xl">
      <div className="flex flex-col gap-6 text-foreground">
        {/* 1. Valorant-Style Rank Header Card with Restrained Glow Pulse */}
        <div
          className="relative overflow-hidden p-6 rounded-3xl border flex items-center justify-between shadow-2xl transition-[box-shadow,border-color] duration-500"
          style={{
            backgroundColor: `${rankInfo.badgeColor}12`,
            borderColor: `${rankInfo.badgeColor}40`,
            boxShadow: `0 0 35px ${rankInfo.glowColor}`,
          }}
        >
          {/* Rank Badge & Tier */}
          <div className="flex items-center gap-4 z-10">
            <div
              className="p-4 rounded-2xl border shadow-xl flex items-center justify-center relative animate-badge-pulse"
              style={{
                backgroundColor: `${rankInfo.badgeColor}25`,
                borderColor: `${rankInfo.badgeColor}60`,
              }}
            >
              <Shield size={36} style={{ color: rankInfo.badgeColor }} />
              <span className="absolute -bottom-1 -right-1 text-[10px] font-black px-1.5 py-0.5 rounded-full bg-black text-white border border-white/20">
                {rankInfo.tier === 'Radiant' ? '★' : `D${rankInfo.division}`}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-wide" style={{ color: rankInfo.badgeColor }}>
                {rankInfo.tier.toUpperCase()} {rankInfo.tier === 'Radiant' ? '' : rankInfo.division}
              </span>
              <span className="text-xs text-foreground/60 font-medium tabular-nums">
                {rankInfo.totalRp} Total Rank Rating (RP)
              </span>
            </div>
          </div>

          {/* Current Streak & Rest Tokens */}
          <div className="flex flex-col items-end gap-1.5 z-10">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
              <Flame size={16} className="fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold tabular-nums">{currentStreak} Day Streak</span>
            </div>
            <span className="text-[10px] text-foreground/40 tabular-nums">
              Longest: {longestStreak}d • {restTokens} Rest Token
            </span>
          </div>
        </div>

        {/* 2. RP Progress to Next Division using themed Progress component */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-foreground/60">Division Progression</span>
            <span className="font-mono text-foreground/90 font-semibold tabular-nums">
              {rankInfo.rpInDivision} / 100 RP
            </span>
          </div>

          <Progress
            value={rankInfo.rpInDivision}
            max={100}
            barColor={rankInfo.badgeColor}
            glow
            className="h-3"
          />

          <span className="text-[11px] text-foreground/40 tabular-nums">
            Earn +{100 - rankInfo.rpInDivision} RP to rank up to{' '}
            {rankInfo.division === 3 ? 'the next tier' : `Division ${rankInfo.division + 1}`}
          </span>
        </div>

        {/* 3. 30-Day RP History Line Chart */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground/80">
              <TrendingUp size={15} className="text-primary" />
              <span>30-Day RP Trajectory</span>
            </div>
            <span className="text-[10px] text-foreground/40">Daily study updates</span>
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

        {/* 4. Gain / Loss Audit Log with Reasons */}
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-semibold text-foreground/60 uppercase tracking-wider">
            Recent RP Events & Multipliers
          </span>

          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <span className="text-xs text-foreground/40 text-center py-4">No RP events recorded yet.</span>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-card/40 border border-border text-xs"
                >
                  <div className="flex flex-col">
                    <span className="text-foreground/80 font-medium">{log.reason}</span>
                    <span className="text-[10px] text-foreground/40 font-mono tabular-nums">{log.date}</span>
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
