// ==============================================================================
// TENPO RANK STORE (Zustand + Persist)
// Connects UI with pure Valorant-style ranking functions in lib/rank.ts
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import confetti from 'canvas-confetti';
import {
  RankStateData,
  RankInfo,
  calculateTierAndDivision,
  evaluateLazyDayRollover,
  calculateStudyRpGains,
  isSessionQualified,
} from '../lib/rank';

interface RankStoreState extends RankStateData {
  dailyGoalMinutes: number;
  todayMinutesStudied: number;
  todayDateKey: string;

  // Actions
  initRankOnOpen: () => void;
  setDailyGoalMinutes: (mins: number) => void;
  recordSessionDuration: (durationSec: number) => void;
  setRankState: (state: Partial<RankStateData>) => void;
  getRankInfo: () => RankInfo;
}

const getTodayString = (): string => new Date().toISOString().split('T')[0];

export const useRankStore = create<RankStoreState>()(
  persist(
    (set, get) => ({
      totalRp: 25, // Start as Seed 1 with some progress
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: getTodayString(),
      shieldUntil: null,
      restTokens: 1,
      dailyGoalMinutes: 60,
      todayMinutesStudied: 0,
      todayDateKey: getTodayString(),
      history: [
        { date: getTodayString(), rp: 25 },
      ],
      logs: [
        {
          id: 'welcome_init',
          date: getTodayString(),
          reason: 'Initial placement in Seed Tier',
          deltaRp: 25,
          totalRpAfter: 25,
        },
      ],

      getRankInfo: () => calculateTierAndDivision(get().totalRp),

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

        // 2. Evaluate days missed lazily
        const rolloverResult = evaluateLazyDayRollover(state, todayStr);
        set({
          ...rolloverResult.newState,
          lastActiveDate: todayStr,
        });
      },

      recordSessionDuration: (durationSec: number) => {
        const state = get();
        const todayStr = getTodayString();
        const durationMins = Math.floor(durationSec / 60);

        if (durationMins <= 0) return;

        const previousMinutes = state.todayMinutesStudied;
        const newMinutes = previousMinutes + durationMins;

        // Calculate gains
        const { finalRp, reasons } = calculateStudyRpGains({
          todayTotalMinutesBefore: previousMinutes,
          todayTotalMinutesAfter: newMinutes,
          dailyGoalMinutes: state.dailyGoalMinutes,
          currentStreak: state.currentStreak,
        });

        const prevRank = calculateTierAndDivision(state.totalRp);
        const newTotalRp = state.totalRp + finalRp;
        const nextRank = calculateTierAndDivision(newTotalRp);

        // Check for promotion celebration!
        if (
          nextRank.tier !== prevRank.tier ||
          nextRank.division > prevRank.division
        ) {
          if (typeof window !== 'undefined') {
            try {
              confetti({
                particleCount: 120,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#eab308', '#6366f1', '#10b981', '#f43f5e'],
              });
            } catch {}
          }
        }

        // Streak check
        const newStreak = state.currentStreak > 0 ? state.currentStreak : 1;
        const newLongest = Math.max(state.longestStreak, newStreak);

        // Audit Logs
        const newLogs = reasons.map((r, i) => ({
          id: `gain_${Date.now()}_${i}`,
          date: todayStr,
          reason: r,
          deltaRp: finalRp,
          totalRpAfter: newTotalRp,
        }));

        // Update 30-day history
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
          logs: [...newLogs, ...state.logs].slice(0, 50),
        });
      },
    }),
    {
      name: 'tenpo_rank_state_v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
