// ==============================================================================
// TENPO LEAGUE-STYLE RANK SYSTEM (100% PURE FUNCTIONS)
// Net-additive point progression, zero blanket inactivity resets.
// ==============================================================================

export type RankTier =
  | 'Iron'
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond'
  | 'Master'
  | 'Grandmaster'
  | 'Challenger';

export interface RankInfo {
  tier: RankTier;
  division: number; // 4, 3, 2, 1 for Iron-Diamond; 1 for Master/GM/Challenger
  divisionRoman: string; // 'IV', 'III', 'II', 'I' or '' for Master/GM/Challenger
  rpInDivision: number; // 0 to 99 in current division
  totalRp: number;
  badgeColor: string;
  glowColor: string;
  nextRankThreshold: number;
  progressPercent: number; // 0 to 100
}

export interface RankAuditLog {
  id: string;
  date: string; // ISO 'YYYY-MM-DD'
  reason: string;
  type?: 'base' | 'efficiency_bonus' | 'goal_bonus' | 'penalty' | 'initial';
  deltaRp: number;
  totalRpAfter: number;
  basePoints?: number;
  efficiencyBonus?: number;
  goalBonus?: number;
  penaltyPoints?: number;
}

export interface RankStateData {
  totalRp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null; // ISO 'YYYY-MM-DD'
  history: { date: string; rp: number }[]; // 30-day cumulative net-additive curve
  logs: RankAuditLog[];
}

export interface Session {
  durationSec: number;
  completed: boolean;
  mode?: string;
  startedAt?: string;
}

export const TIERS_ORDER: RankTier[] = [
  'Iron',
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
  'Master',
  'Grandmaster',
  'Challenger',
];

export const TIER_CONFIG: Record<
  RankTier,
  {
    baseRp: number;
    divisions: number;
    badgeColor: string;
    glowColor: string;
    name: string;
  }
> = {
  Iron: {
    baseRp: 0,
    divisions: 4,
    badgeColor: '#94a3b8', // Grey
    glowColor: 'rgba(148, 163, 184, 0.45)',
    name: 'Iron',
  },
  Bronze: {
    baseRp: 400,
    divisions: 4,
    badgeColor: '#cd7f32', // Copper
    glowColor: 'rgba(205, 127, 50, 0.45)',
    name: 'Bronze',
  },
  Silver: {
    baseRp: 800,
    divisions: 4,
    badgeColor: '#e2e8f0', // Silver-white
    glowColor: 'rgba(226, 232, 240, 0.5)',
    name: 'Silver',
  },
  Gold: {
    baseRp: 1200,
    divisions: 4,
    badgeColor: '#f59e0b', // Gold
    glowColor: 'rgba(245, 158, 11, 0.5)',
    name: 'Gold',
  },
  Platinum: {
    baseRp: 1600,
    divisions: 4,
    badgeColor: '#14b8a6', // Teal
    glowColor: 'rgba(20, 184, 166, 0.5)',
    name: 'Platinum',
  },
  Diamond: {
    baseRp: 2000,
    divisions: 4,
    badgeColor: '#38bdf8', // Light blue
    glowColor: 'rgba(56, 189, 248, 0.5)',
    name: 'Diamond',
  },
  Master: {
    baseRp: 2400,
    divisions: 1,
    badgeColor: '#a855f7', // Purple
    glowColor: 'rgba(168, 85, 247, 0.55)',
    name: 'Master',
  },
  Grandmaster: {
    baseRp: 3000,
    divisions: 1,
    badgeColor: '#f43f5e', // Red-purple
    glowColor: 'rgba(244, 63, 94, 0.55)',
    name: 'Grandmaster',
  },
  Challenger: {
    baseRp: 4000,
    divisions: 1,
    badgeColor: '#fef08a', // Gold-white shimmer
    glowColor: 'rgba(254, 240, 138, 0.65)',
    name: 'Challenger',
  },
};

const DIVISION_ROMANS = ['IV', 'III', 'II', 'I']; // Ascending: IV (lowest) -> I (highest)

/**
 * Pure function: Calculate Rank Tier and Division from Total RP.
 * League of Legends style:
 * - Iron through Diamond: 4 divisions each (IV to I, ascending), 100 points per division.
 * - Master (2400-2999), Grandmaster (3000-3999), Challenger (4000+): continuous point tiers.
 */
export function calculateTierAndDivision(totalRp: number): RankInfo {
  const safeRp = Math.max(0, Number(totalRp) || 0);

  // Endgame continuous tiers
  if (safeRp >= 4000) {
    return {
      tier: 'Challenger',
      division: 1,
      divisionRoman: '',
      rpInDivision: Math.floor(safeRp - 4000),
      totalRp: safeRp,
      badgeColor: TIER_CONFIG.Challenger.badgeColor,
      glowColor: TIER_CONFIG.Challenger.glowColor,
      nextRankThreshold: 0,
      progressPercent: 100,
    };
  }

  if (safeRp >= 3000) {
    const inTier = safeRp - 3000;
    return {
      tier: 'Grandmaster',
      division: 1,
      divisionRoman: '',
      rpInDivision: Math.floor(inTier),
      totalRp: safeRp,
      badgeColor: TIER_CONFIG.Grandmaster.badgeColor,
      glowColor: TIER_CONFIG.Grandmaster.glowColor,
      nextRankThreshold: 4000 - safeRp,
      progressPercent: Math.min(100, Math.round((inTier / 1000) * 100)),
    };
  }

  if (safeRp >= 2400) {
    const inTier = safeRp - 2400;
    return {
      tier: 'Master',
      division: 1,
      divisionRoman: '',
      rpInDivision: Math.floor(inTier),
      totalRp: safeRp,
      badgeColor: TIER_CONFIG.Master.badgeColor,
      glowColor: TIER_CONFIG.Master.glowColor,
      nextRankThreshold: 3000 - safeRp,
      progressPercent: Math.min(100, Math.round((inTier / 600) * 100)),
    };
  }

  // Tiered ranks (Iron to Diamond: 400 points per tier, 100 points per division)
  const tierIndex = Math.min(5, Math.floor(safeRp / 400));
  const tier = TIERS_ORDER[tierIndex];
  const config = TIER_CONFIG[tier];
  const rpInTier = safeRp - config.baseRp;

  // divIndex 0 -> IV, 1 -> III, 2 -> II, 3 -> I
  const divIndex = Math.min(3, Math.floor(rpInTier / 100));
  const divisionRoman = DIVISION_ROMANS[divIndex];
  const divisionNumber = 4 - divIndex; // IV = 4, III = 3, II = 2, I = 1
  const rpInDivision = Math.floor(rpInTier % 100);
  const nextRankThreshold = 100 - rpInDivision;
  const progressPercent = Math.min(100, Math.max(0, rpInDivision));

  return {
    tier,
    division: divisionNumber,
    divisionRoman,
    rpInDivision,
    totalRp: safeRp,
    badgeColor: config.badgeColor,
    glowColor: config.glowColor,
    nextRankThreshold,
    progressPercent,
  };
}

/**
 * Pure function: Calculate Base Study Points.
 * Base rate: 5 points per hour of completed focus time, prorated.
 * Formula: (durationSec / 3600) * 5
 * e.g. 5 hours (18000s) = 25 points
 * e.g. 25 minutes (1500s) = ~2.08 points
 */
export function calculateBasePoints(durationSec: number): number {
  if (durationSec <= 0) return 0;
  return Number(((durationSec / 3600) * 5).toFixed(2));
}

/**
 * TUNABLE THRESHOLDS for calculateEfficiencyMultiplier:
 * - MIN_EFFECTIVE_SESSION_SEC: 300s (5 min). Shorter sessions not completed signal distraction.
 * - HIGH_COMPLETION_THRESHOLD: 0.90 (>=90% reached planned duration or extended -> 1.3x)
 * - DISTRACTION_ABANDON_THRESHOLD: 0.50 (>50% abandoned within first few minutes -> 0.7x)
 */
export const EFFICIENCY_THRESHOLDS = {
  MIN_EFFECTIVE_SESSION_SEC: 300,
  HIGH_COMPLETION_THRESHOLD: 0.9,
  DISTRACTION_ABANDON_THRESHOLD: 0.5,
  MULTIPLIER_HIGH: 1.3,
  MULTIPLIER_NORMAL: 1.0,
  MULTIPLIER_LOW: 0.7,
} as const;

/**
 * Pure function: Calculate Efficiency Multiplier (0.7x to 1.3x).
 * Based on session completion quality for the day:
 * - 1.3x: >=90% of started sessions reached planned duration or were extended (not abandoned early)
 * - 0.7x: most sessions (>50%) were started and abandoned within first few minutes
 * - 1.0x: normal mixed day
 */
export function calculateEfficiencyMultiplier(sessionsToday: Session[]): number {
  if (!sessionsToday || sessionsToday.length === 0) {
    return EFFICIENCY_THRESHOLDS.MULTIPLIER_NORMAL;
  }

  const total = sessionsToday.length;
  const completedCount = sessionsToday.filter((s) => s.completed).length;
  const abandonedEarlyCount = sessionsToday.filter(
    (s) => !s.completed && s.durationSec < EFFICIENCY_THRESHOLDS.MIN_EFFECTIVE_SESSION_SEC
  ).length;

  // Threshold 1: >=90% completed
  if (completedCount / total >= EFFICIENCY_THRESHOLDS.HIGH_COMPLETION_THRESHOLD) {
    return EFFICIENCY_THRESHOLDS.MULTIPLIER_HIGH;
  }

  // Threshold 2: majority abandoned within first few minutes
  if (abandonedEarlyCount / total > EFFICIENCY_THRESHOLDS.DISTRACTION_ABANDON_THRESHOLD) {
    return EFFICIENCY_THRESHOLDS.MULTIPLIER_LOW;
  }

  return EFFICIENCY_THRESHOLDS.MULTIPLIER_NORMAL;
}

export interface StudyPointsGainResult {
  basePoints: number;
  efficiencyMultiplier: number;
  efficiencyBonus: number;
  goalBonus: number;
  totalGained: number;
  reasons: string[];
}

/**
 * Pure function: Calculate points earned upon completing a focus session.
 * Base points + Efficiency multiplier + flat +10 Daily Goal bonus when crossing target.
 */
export function calculateStudyPoints(params: {
  sessionDurationSec: number;
  sessionsToday: Session[];
  todayTotalMinutesBefore: number;
  todayTotalMinutesAfter: number;
  dailyGoalMinutes: number;
}): StudyPointsGainResult {
  const {
    sessionDurationSec,
    sessionsToday,
    todayTotalMinutesBefore,
    todayTotalMinutesAfter,
    dailyGoalMinutes,
  } = params;

  const basePoints = calculateBasePoints(sessionDurationSec);
  const efficiencyMultiplier = calculateEfficiencyMultiplier(sessionsToday);
  const multipliedPoints = Number((basePoints * efficiencyMultiplier).toFixed(2));
  const efficiencyBonus = Number((multipliedPoints - basePoints).toFixed(2));

  let goalBonus = 0;
  const reasons: string[] = [];

  const minsStudied = Math.round(sessionDurationSec / 60);
  reasons.push(`+${basePoints} pts: Focus session completed (${minsStudied}m)`);

  if (efficiencyMultiplier === 1.3) {
    reasons.push(`+${efficiencyBonus} pts: High efficiency bonus (1.3× completion rate)`);
  } else if (efficiencyMultiplier === 0.7) {
    reasons.push(`${efficiencyBonus} pts: Distraction penalty (0.7× multiplier for abandoned sessions)`);
  }

  // Daily goal bonus: +10 flat if user meets daily study-time goal
  if (todayTotalMinutesBefore < dailyGoalMinutes && todayTotalMinutesAfter >= dailyGoalMinutes) {
    goalBonus = 10;
    reasons.push(`+10 pts: Daily Goal (${dailyGoalMinutes}m) achieved!`);
  }

  const totalGained = Math.max(0, Number((multipliedPoints + goalBonus).toFixed(2)));

  return {
    basePoints,
    efficiencyMultiplier,
    efficiencyBonus,
    goalBonus,
    totalGained,
    reasons,
  };
}

/**
 * Pure function: Apply commitment penalty with tier boundary buffer protection.
 * Rule:
 * - Missed commitment: -25 points.
 * - Points floor at 0.
 * - Small buffer: if points drop within a division due to a missed commitment,
 *   don't demote a full tier from a single -25 penalty unless it crosses the tier floor.
 */
export function applyCommitmentPenalty(
  currentRp: number,
  penalty = 25
): { newRp: number; deducted: number } {
  if (currentRp <= 0) return { newRp: 0, deducted: 0 };

  const currentRank = calculateTierAndDivision(currentRp);
  const tierConfig = TIER_CONFIG[currentRank.tier];
  const tierFloor = tierConfig.baseRp;

  let rawNewRp = currentRp - penalty;

  // Buffer: If the user was above their current tier floor, clamp to tierFloor on a single penalty
  // so a single -25 does not demote them out of their tier unless they were already at the floor.
  if (currentRp > tierFloor && rawNewRp < tierFloor) {
    rawNewRp = tierFloor;
  }

  const finalRp = Math.max(0, rawNewRp);
  const deducted = Number((currentRp - finalRp).toFixed(2));

  return { newRp: finalRp, deducted };
}

export interface BrokenCommitment {
  title: string;
  date: string; // 'YYYY-MM-DD'
}

/**
 * Pure function: Day rollover evaluation.
 * CRITICAL RULE:
 * - ONLY deduct points for broken planned commitments (-25 pts each).
 * - A day with NO plan set at all incurs ZERO penalty (never penalize for inactivity).
 * - Points floor at 0.
 */
export function evaluateDayRollover(
  state: RankStateData,
  todayDateStr: string,
  brokenCommitments: BrokenCommitment[] = []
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

  // Same day and no new broken commitments -> no changes
  if (state.lastActiveDate === todayDateStr && brokenCommitments.length === 0) {
    return { newState: state, logsAdded: [] };
  }

  let currentRp = state.totalRp;
  const logs: RankAuditLog[] = [];

  for (const commitment of brokenCommitments) {
    const { newRp, deducted } = applyCommitmentPenalty(currentRp, 25);
    currentRp = newRp;

    const weekday = new Date(commitment.date + 'T12:00:00Z').toLocaleDateString('en-US', {
      weekday: 'long',
    });

    logs.push({
      id: `penalty_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      date: todayDateStr,
      reason: `Missed commitment: '${commitment.title}' on ${weekday}`,
      type: 'penalty',
      deltaRp: -deducted,
      totalRpAfter: currentRp,
      penaltyPoints: deducted,
    });
  }

  // Update 30-day cumulative net-additive history
  const updatedHistory = [...state.history];
  const existingIndex = updatedHistory.findIndex((h) => h.date === todayDateStr);
  if (existingIndex >= 0) {
    updatedHistory[existingIndex] = { date: todayDateStr, rp: currentRp };
  } else {
    updatedHistory.push({ date: todayDateStr, rp: currentRp });
    if (updatedHistory.length > 30) updatedHistory.shift();
  }

  return {
    newState: {
      ...state,
      totalRp: currentRp,
      lastActiveDate: todayDateStr,
      history: updatedHistory,
      logs: [...logs, ...state.logs].slice(0, 100),
    },
    logsAdded: logs,
  };
}

export interface WeeklyBreakdown {
  basePoints: number;
  efficiencyBonus: number;
  goalBonus: number;
  totalGained: number;
  penalties: number;
  missedCommitments: string[];
  formattedSummary: string;
}

/**
 * Pure function: Get formatted weekly points breakdown.
 * Generates:
 * "This week: +140 (112 base, +18 efficiency bonus, +10 goal bonus) − 25 (missed commitment: 'Finish Chapter 4 reading' on Tuesday)."
 */
export function getWeeklyBreakdown(
  logs: RankAuditLog[],
  referenceDateStr?: string
): WeeklyBreakdown {
  const today = referenceDateStr ? new Date(referenceDateStr + 'T23:59:59Z') : new Date();
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const weekLogs = (logs || []).filter((l) => {
    if (!l.date) return false;
    const logDate = new Date(l.date + 'T12:00:00Z');
    return logDate >= sevenDaysAgo && logDate <= today;
  });

  let basePoints = 0;
  let efficiencyBonus = 0;
  let goalBonus = 0;
  let penalties = 0;
  const missedCommitments: string[] = [];

  for (const log of weekLogs) {
    if (log.deltaRp > 0) {
      if (log.basePoints !== undefined) {
        basePoints += log.basePoints;
        efficiencyBonus += log.efficiencyBonus || 0;
        goalBonus += log.goalBonus || 0;
      } else {
        basePoints += log.deltaRp;
      }
    } else if (log.deltaRp < 0) {
      penalties += Math.abs(log.deltaRp);
      if (log.reason) {
        const cleaned = log.reason.replace(/^Missed commitment:\s*/i, '').replace(/\s*\(-25.*$/i, '');
        missedCommitments.push(cleaned);
      }
    }
  }

  basePoints = Number(basePoints.toFixed(1));
  efficiencyBonus = Number(efficiencyBonus.toFixed(1));
  goalBonus = Number(goalBonus.toFixed(1));
  const totalGained = Number((basePoints + efficiencyBonus + goalBonus).toFixed(1));

  let summary = `This week: +${totalGained} (${basePoints} base, +${efficiencyBonus} efficiency bonus, +${goalBonus} goal bonus)`;
  if (penalties > 0) {
    const commitmentsText =
      missedCommitments.length > 0 ? ` (missed commitment: ${missedCommitments.join(', ')})` : '';
    summary += ` − ${penalties}${commitmentsText}`;
  }
  summary += '.';

  return {
    basePoints,
    efficiencyBonus,
    goalBonus,
    totalGained,
    penalties,
    missedCommitments,
    formattedSummary: summary,
  };
}
