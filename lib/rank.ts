// ==============================================================================
// TENPO VALORANT-STYLE RANK SYSTEM (100% PURE FUNCTIONS)
// Fully unit-testable, deterministic, zero store dependencies.
// ==============================================================================

export type RankTier =
  | 'Seed'
  | 'Sprout'
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond'
  | 'Ascendant'
  | 'Radiant';

export interface RankInfo {
  tier: RankTier;
  division: number; // 1, 2, 3 (Radiant has division 1 only)
  rpInDivision: number; // 0 to 99
  totalRp: number;
  badgeColor: string;
  glowColor: string;
}

export interface RankAuditLog {
  id: string;
  date: string;
  reason: string;
  deltaRp: number;
  totalRpAfter: number;
}

export interface RankStateData {
  totalRp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null; // ISO 'YYYY-MM-DD'
  shieldUntil: string | null; // ISO 'YYYY-MM-DD'
  restTokens: number; // 1 free rest day token per week
  history: { date: string; rp: number }[]; // 30-day RP history for line chart
  logs: RankAuditLog[];
}

export const TIERS_ORDER: RankTier[] = [
  'Seed',
  'Sprout',
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
  'Ascendant',
  'Radiant',
];

export const TIER_CONFIG: Record<
  RankTier,
  { baseRp: number; maxDivision: number; badgeColor: string; glowColor: string }
> = {
  Seed: { baseRp: 0, maxDivision: 3, badgeColor: '#6b7280', glowColor: 'rgba(107, 114, 128, 0.4)' },
  Sprout: { baseRp: 300, maxDivision: 3, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)' },
  Bronze: { baseRp: 600, maxDivision: 3, badgeColor: '#d97706', glowColor: 'rgba(217, 119, 6, 0.4)' },
  Silver: { baseRp: 900, maxDivision: 3, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)' },
  Gold: { baseRp: 1200, maxDivision: 3, badgeColor: '#eab308', glowColor: 'rgba(234, 179, 8, 0.4)' },
  Platinum: { baseRp: 1500, maxDivision: 3, badgeColor: '#06b6d4', glowColor: 'rgba(6, 182, 212, 0.4)' },
  Diamond: { baseRp: 1800, maxDivision: 3, badgeColor: '#a855f7', glowColor: 'rgba(168, 85, 247, 0.4)' },
  Ascendant: { baseRp: 2100, maxDivision: 3, badgeColor: '#ec4899', glowColor: 'rgba(236, 72, 153, 0.4)' },
  Radiant: { baseRp: 2400, maxDivision: 1, badgeColor: '#facc15', glowColor: 'rgba(250, 204, 21, 0.6)' },
};

/**
 * Pure function: Calculate Rank Tier and Division from Total RP.
 */
export function calculateTierAndDivision(totalRp: number): RankInfo {
  const safeRp = Math.max(0, Math.floor(totalRp));

  if (safeRp >= 2400) {
    return {
      tier: 'Radiant',
      division: 1,
      rpInDivision: Math.min(100, safeRp - 2400),
      totalRp: safeRp,
      badgeColor: TIER_CONFIG.Radiant.badgeColor,
      glowColor: TIER_CONFIG.Radiant.glowColor,
    };
  }

  const tierIndex = Math.min(TIERS_ORDER.length - 2, Math.floor(safeRp / 300));
  const tier = TIERS_ORDER[tierIndex];
  const config = TIER_CONFIG[tier];
  const rpInTier = safeRp - config.baseRp;
  const division = Math.min(3, Math.floor(rpInTier / 100) + 1);
  const rpInDivision = rpInTier % 100;

  return {
    tier,
    division,
    rpInDivision,
    totalRp: safeRp,
    badgeColor: config.badgeColor,
    glowColor: config.glowColor,
  };
}

/**
 * Pure function: Get streak multiplier
 * 3-day x1.1, 7-day x1.25, 14-day x1.5, 30-day x2.0
 */
export function getStreakMultiplier(streakDays: number): number {
  if (streakDays >= 30) return 2.0;
  if (streakDays >= 14) return 1.5;
  if (streakDays >= 7) return 1.25;
  if (streakDays >= 3) return 1.1;
  return 1.0;
}

/**
 * Helper to compute date diff in days
 */
export function getDaysBetween(dateStrA: string, dateStrB: string): number {
  const dateA = new Date(dateStrA + 'T00:00:00Z');
  const dateB = new Date(dateStrB + 'T00:00:00Z');
  const diffTime = Math.abs(dateB.getTime() - dateA.getTime());
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Pure function: Lazy Evaluation on App Open.
 * Evaluates days missed since lastActiveDate, applies rest day token or penalty,
 * caps penalty at -50 RP per missed week, handles demotion shields, and floors at Seed 1 (0 RP).
 */
export function evaluateLazyDayRollover(
  state: RankStateData,
  todayDateStr: string
): { newState: RankStateData; logsAdded: RankAuditLog[] } {
  if (!state.lastActiveDate) {
    return {
      newState: {
        ...state,
        lastActiveDate: todayDateStr,
      },
      logsAdded: [],
    };
  }

  if (state.lastActiveDate === todayDateStr) {
    return { newState: state, logsAdded: [] };
  }

  const daysMissed = getDaysBetween(state.lastActiveDate, todayDateStr) - 1;
  if (daysMissed <= 0) {
    return { newState: state, logsAdded: [] };
  }

  let penalty = 0;
  let currentRestTokens = state.restTokens;
  let streak = state.currentStreak;
  const logs: RankAuditLog[] = [];

  // Check demotion shield
  const isShieldActive =
    state.shieldUntil !== null && new Date(todayDateStr) <= new Date(state.shieldUntil);

  if (daysMissed === 1 && currentRestTokens > 0) {
    // 1 missed day forgiven by weekly rest day token
    currentRestTokens -= 1;
    logs.push({
      id: `rest-${todayDateStr}`,
      date: todayDateStr,
      reason: '1 Rest Day Token applied (Streak protected)',
      deltaRp: 0,
      totalRpAfter: state.totalRp,
    });
  } else {
    // Penalty calculation
    const rawPenalty = daysMissed * 15;
    // Cap penalty at -50 RP max per missed week
    penalty = Math.min(50, rawPenalty);
    streak = 0; // Streak broken

    if (isShieldActive) {
      penalty = 0;
      logs.push({
        id: `shield-${todayDateStr}`,
        date: todayDateStr,
        reason: 'Demotion Shield active (Penalty absorbed)',
        deltaRp: 0,
        totalRpAfter: state.totalRp,
      });
    } else {
      logs.push({
        id: `missed-${todayDateStr}`,
        date: todayDateStr,
        reason: `Missed ${daysMissed} day(s) study penalty (-${penalty} RP)`,
        deltaRp: -penalty,
        totalRpAfter: Math.max(0, state.totalRp - penalty),
      });
    }
  }

  const finalRp = Math.max(0, state.totalRp - penalty);

  const updatedHistory = [...state.history];
  if (!updatedHistory.find((h) => h.date === todayDateStr)) {
    updatedHistory.push({ date: todayDateStr, rp: finalRp });
    if (updatedHistory.length > 30) updatedHistory.shift();
  }

  return {
    newState: {
      ...state,
      totalRp: finalRp,
      currentStreak: streak,
      restTokens: currentRestTokens,
      history: updatedHistory,
      logs: [...logs, ...state.logs].slice(0, 50),
    },
    logsAdded: logs,
  };
}

/**
 * Pure function: Calculate RP gain when a qualified study session is completed.
 * Rule:
 * - >=10 min studied: +5 RP
 * - Hit daily goal: +15 RP
 * - Extra 30 min beyond goal: +5 RP per extra 30 min, capped at +20 RP/day
 * - Multiplied by active streak multiplier
 */
export function calculateStudyRpGains(params: {
  todayTotalMinutesBefore: number;
  todayTotalMinutesAfter: number;
  dailyGoalMinutes: number;
  currentStreak: number;
}): { baseRp: number; multiplier: number; finalRp: number; reasons: string[] } {
  const { todayTotalMinutesBefore, todayTotalMinutesAfter, dailyGoalMinutes, currentStreak } =
    params;

  let baseRp = 0;
  const reasons: string[] = [];

  // 1. First 10 minutes studied today (+5 RP)
  if (todayTotalMinutesBefore < 10 && todayTotalMinutesAfter >= 10) {
    baseRp += 5;
    reasons.push('+5 RP: Daily study minimum (10m) reached');
  }

  // 2. Reached daily goal (+15 RP)
  if (todayTotalMinutesBefore < dailyGoalMinutes && todayTotalMinutesAfter >= dailyGoalMinutes) {
    baseRp += 15;
    reasons.push(`+15 RP: Daily Goal (${dailyGoalMinutes}m) achieved!`);
  }

  // 3. Extra 30 minutes beyond goal (up to +20 RP max per day)
  if (todayTotalMinutesAfter > dailyGoalMinutes) {
    const extraMinsBefore = Math.max(0, todayTotalMinutesBefore - dailyGoalMinutes);
    const extraMinsAfter = todayTotalMinutesAfter - dailyGoalMinutes;

    const extraBlocksBefore = Math.min(4, Math.floor(extraMinsBefore / 30));
    const extraBlocksAfter = Math.min(4, Math.floor(extraMinsAfter / 30));

    const newBlocksEarned = extraBlocksAfter - extraBlocksBefore;
    if (newBlocksEarned > 0) {
      const extraGains = newBlocksEarned * 5;
      baseRp += extraGains;
      reasons.push(`+${extraGains} RP: Extra study bonus (+5 RP per 30m over goal)`);
    }
  }

  const multiplier = getStreakMultiplier(currentStreak);
  const finalRp = Math.round(baseRp * multiplier);

  if (multiplier > 1 && baseRp > 0) {
    reasons.push(`Streak Bonus: ×${multiplier} multiplier applied!`);
  }

  return { baseRp, multiplier, finalRp, reasons };
}
