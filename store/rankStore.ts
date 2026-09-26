// ==============================================================================
// TENPO RANK STORE (Zustand + Persist)
// Connects UI with pure League-style ranking functions in lib/rank.ts
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import confetti from 'canvas-confetti';
import {
  RankStateData,
  RankInfo,
  RankAuditLog,
  calculateTierAndDivision,
  calculateStudyPoints,
  evaluateDayRollover,
  getWeeklyBreakdown,
  WeeklyBreakdown,
  Session,
} from '../lib/rank';
import { useTaskStore } from './taskStore';
import { useTimerStore } from './timerStore';

interface RankStoreState extends RankStateData {
  dailyGoalMinutes: number;
  todayMinutesStudied: number;
  todayDateKey: string;

  // Actions
  initRankOnOpen: () => void;
  setDailyGoalMinutes: (mins: number) => void;
  recordSessionDuration: (durationSec: number, completed?: boolean) => void;
  setRankState: (state: Partial<RankStateData>) => void;
  getRankInfo: () => RankInfo;
  getWeeklyStats: () => WeeklyBreakdown;
}

const getTodayString = (): string => new Date().toISOString().split('T')[0];

export const useRankStore = create<RankStoreState>()(
  persist(
    (set, get) => ({
      totalRp: 25, // Start with initial welcome progress
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: getTodayString(),
      dailyGoalMinutes: 60,
      todayMinutesStudied: 0,
      todayDateKey: getTodayString(),
      history: [{ date: getTodayString(), rp: 25 }],
      logs: [
        {
          id: 'welcome_init',
          date: getTodayString(),
          reason: 'Initial placement in Iron IV',
          type: 'initial',
          deltaRp: 25,
          totalRpAfter: 25,
          basePoints: 25,
        },
      ],

      getRankInfo: () => calculateTierAndDivision(get().totalRp),

      getWeeklyStats: () => getWeeklyBreakdown(get().logs, getTodayString()),

      setDailyGoalMinutes: (dailyGoalMinutes) => set({ dailyGoalMinutes }),

      setRankState: (updates) => set((state) => ({ ...state, ...updates })),

      // Lazy check on app launch
      initRankOnOpen: () => {
        const todayStr = getTodayString();
        const state = get();

        // 1. Reset daily study minutes counter if new day
        if (state.todayDateKey !== todayStr) {
          set({
            todayDateKey: todayStr,
            todayMinutesStudied: 0,
          });
        }

        // 2. Check for broken planned commitments from past days
        const brokenCommitments = useTaskStore.getState().getBrokenCommitments(todayStr);

        // 3. Evaluate rollover (penalties ONLY for broken commitments, never for inactivity)
        const rolloverResult = evaluateDayRollover(state, todayStr, brokenCommitments);

        // Mark evaluated commitments in task store so they aren't penalized again
        if (brokenCommitments.length > 0) {
          useTaskStore
            .getState()
            .markCommitmentsEvaluated(brokenCommitments.map((b) => b.taskId));
        }

        set({
          ...rolloverResult.newState,
          lastActiveDate: todayStr,
        });
      },

      recordSessionDuration: (durationSec: number, completed = true) => {
        const state = get();
        const todayStr = getTodayString();
        const durationMins = Math.floor(durationSec / 60);

        if (durationSec <= 0) return;

        const previousMinutes = state.todayMinutesStudied;
        const newMinutes = previousMinutes + durationMins;

        // Fetch today's sessions from timerStore for quality/efficiency evaluation
        const allSessions = useTimerStore.getState().sessions;
        const sessionsToday: Session[] = allSessions
          .filter((s) => s.startedAt && s.startedAt.startsWith(todayStr))
          .map((s) => ({
            durationSec: s.durationSec,
            completed: s.completed,
            mode: s.mode,
            startedAt: s.startedAt,
          }));

        // Include current session if not yet in store
        sessionsToday.push({
          durationSec,
          completed,
          mode: 'focus',
        });

        // Calculate gains (base rate + efficiency multiplier + daily goal bonus)
        const {
          basePoints,
          efficiencyMultiplier,
          efficiencyBonus,
          goalBonus,
          totalGained,
          reasons,
        } = calculateStudyPoints({
          sessionDurationSec: durationSec,
          sessionsToday,
          todayTotalMinutesBefore: previousMinutes,
          todayTotalMinutesAfter: newMinutes,
          dailyGoalMinutes: state.dailyGoalMinutes,
        });

        const prevRank = calculateTierAndDivision(state.totalRp);
        const newTotalRp = Number((state.totalRp + totalGained).toFixed(2));
        const nextRank = calculateTierAndDivision(newTotalRp);

        // Promotion celebration confetti!
        if (
          nextRank.tier !== prevRank.tier ||
          nextRank.division < prevRank.division // Ascending: IV(4) -> I(1)
        ) {
          if (typeof window !== 'undefined') {
            try {
              confetti({
                particleCount: 120,
                spread: 70,
                origin: { y: 0.6 },
                colors: [nextRank.badgeColor, '#f59e0b', '#10b981', '#6366f1'],
              });
            } catch {}
          }
        }

        // Streak check
        const newStreak = state.currentStreak > 0 ? state.currentStreak : 1;
        const newLongest = Math.max(state.longestStreak, newStreak);

        // Audit log entry with breakdown metadata
        const newLog: RankAuditLog = {
          id: `gain_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          date: todayStr,
          reason: reasons.join(' • '),
          type: goalBonus > 0 ? 'goal_bonus' : efficiencyBonus > 0 ? 'efficiency_bonus' : 'base',
          deltaRp: totalGained,
          totalRpAfter: newTotalRp,
          basePoints,
          efficiencyBonus,
          goalBonus,
        };

        // Update 30-day cumulative net-additive history
        const updatedHistory = [...state.history];
        const existingIndex = updatedHistory.findIndex((h) => h.date === todayStr);
        if (existingIndex >= 0) {
          updatedHistory[existingIndex] = { date: todayStr, rp: newTotalRp };
        } else {
          updatedHistory.push({ date: todayStr, rp: newTotalRp });
          if (updatedHistory.length > 30) updatedHistory.shift();
        }

        set({
          totalRp: newTotalRp,
          todayMinutesStudied: newMinutes,
          todayDateKey: todayStr,
          lastActiveDate: todayStr,
          currentStreak: newStreak,
          longestStreak: newLongest,
          history: updatedHistory,
          logs: [newLog, ...state.logs].slice(0, 100),
        });
      },
    }),
    {
      name: 'tenpo_rank_state_v2',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
