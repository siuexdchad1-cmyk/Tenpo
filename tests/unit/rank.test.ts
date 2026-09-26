import { describe, it, expect } from 'vitest';
import {
  calculateTierAndDivision,
  calculateBasePoints,
  calculateEfficiencyMultiplier,
  calculateStudyPoints,
  applyCommitmentPenalty,
  evaluateDayRollover,
  getWeeklyBreakdown,
  RankStateData,
  RankAuditLog,
  TIER_CONFIG,
} from '../../lib/rank';

describe('Rank Engine - calculateTierAndDivision (League of Legends style)', () => {
  it('correctly maps 0 RP to Iron IV', () => {
    const res = calculateTierAndDivision(0);
    expect(res.tier).toBe('Iron');
    expect(res.division).toBe(4);
    expect(res.divisionRoman).toBe('IV');
    expect(res.rpInDivision).toBe(0);
    expect(res.totalRp).toBe(0);
    expect(res.badgeColor).toBe('#94a3b8'); // Grey
  });

  it('correctly maps ascending divisions within Iron (IV to I)', () => {
    const div3 = calculateTierAndDivision(150);
    expect(div3.tier).toBe('Iron');
    expect(div3.division).toBe(3);
    expect(div3.divisionRoman).toBe('III');
    expect(div3.rpInDivision).toBe(50);

    const div2 = calculateTierAndDivision(275);
    expect(div2.tier).toBe('Iron');
    expect(div2.division).toBe(2);
    expect(div2.divisionRoman).toBe('II');
    expect(div2.rpInDivision).toBe(75);

    const div1 = calculateTierAndDivision(399);
    expect(div1.tier).toBe('Iron');
    expect(div1.division).toBe(1);
    expect(div1.divisionRoman).toBe('I');
    expect(div1.rpInDivision).toBe(99);
  });

  it('correctly transitions across all League tiers (100 RP / division, 400 RP / tier)', () => {
    expect(calculateTierAndDivision(400).tier).toBe('Bronze');
    expect(calculateTierAndDivision(400).divisionRoman).toBe('IV');
    expect(calculateTierAndDivision(400).badgeColor).toBe('#cd7f32'); // Copper

    expect(calculateTierAndDivision(800).tier).toBe('Silver');
    expect(calculateTierAndDivision(800).divisionRoman).toBe('IV');
    expect(calculateTierAndDivision(800).badgeColor).toBe('#e2e8f0'); // Silver-white

    expect(calculateTierAndDivision(1200).tier).toBe('Gold');
    expect(calculateTierAndDivision(1200).divisionRoman).toBe('IV');
    expect(calculateTierAndDivision(1200).badgeColor).toBe('#f59e0b'); // Gold

    expect(calculateTierAndDivision(1600).tier).toBe('Platinum');
    expect(calculateTierAndDivision(1600).divisionRoman).toBe('IV');
    expect(calculateTierAndDivision(1600).badgeColor).toBe('#14b8a6'); // Teal

    expect(calculateTierAndDivision(2000).tier).toBe('Diamond');
    expect(calculateTierAndDivision(2000).divisionRoman).toBe('IV');
    expect(calculateTierAndDivision(2000).badgeColor).toBe('#38bdf8'); // Light blue
  });

  it('correctly handles Master, Grandmaster, and Challenger continuous apex tiers', () => {
    // Master starts at 2400 RP
    const master = calculateTierAndDivision(2550);
    expect(master.tier).toBe('Master');
    expect(master.divisionRoman).toBe('');
    expect(master.rpInDivision).toBe(150);
    expect(master.badgeColor).toBe('#a855f7'); // Purple

    // Grandmaster starts at 3000 RP
    const gm = calculateTierAndDivision(3450);
    expect(gm.tier).toBe('Grandmaster');
    expect(gm.divisionRoman).toBe('');
    expect(gm.rpInDivision).toBe(450);
    expect(gm.badgeColor).toBe('#f43f5e'); // Red-purple

    // Challenger starts at 4000 RP
    const chal = calculateTierAndDivision(4200);
    expect(chal.tier).toBe('Challenger');
    expect(chal.divisionRoman).toBe('');
    expect(chal.rpInDivision).toBe(200);
    expect(chal.badgeColor).toBe('#fef08a'); // Gold-white shimmer
  });

  it('handles negative or invalid values gracefully without errors', () => {
    const negative = calculateTierAndDivision(-100);
    expect(negative.tier).toBe('Iron');
    expect(negative.division).toBe(4);
    expect(negative.divisionRoman).toBe('IV');
    expect(negative.totalRp).toBe(0);
  });
});

describe('Rank Engine - calculateBasePoints', () => {
  it('awards exactly 25 points for 5 hours of study', () => {
    const fiveHoursSec = 5 * 3600;
    expect(calculateBasePoints(fiveHoursSec)).toBe(25);
  });

  it('prorates points proportionally (25 minutes = ~2.08 points)', () => {
    const twentyFiveMinsSec = 25 * 60; // 1500 sec
    expect(calculateBasePoints(twentyFiveMinsSec)).toBe(2.08);
  });

  it('returns 0 for non-positive duration', () => {
    expect(calculateBasePoints(0)).toBe(0);
    expect(calculateBasePoints(-50)).toBe(0);
  });
});

describe('Rank Engine - calculateEfficiencyMultiplier', () => {
  it('returns 1.0 for empty sessions list', () => {
    expect(calculateEfficiencyMultiplier([])).toBe(1.0);
  });

  it('returns 1.3x if >=90% of sessions were completed without early abandonment', () => {
    const sessions = [
      { durationSec: 1500, completed: true },
      { durationSec: 3000, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 120, completed: false }, // 1 abandon out of 10 = 90% completed
    ];
    expect(calculateEfficiencyMultiplier(sessions)).toBe(1.3);
  });

  it('returns 0.7x if majority of sessions were abandoned early within first few minutes (<5 min)', () => {
    const sessions = [
      { durationSec: 120, completed: false },
      { durationSec: 60, completed: false },
      { durationSec: 180, completed: false },
      { durationSec: 1500, completed: true },
    ];
    // 3 abandoned out of 4 = 75% abandoned early
    expect(calculateEfficiencyMultiplier(sessions)).toBe(0.7);
  });

  it('returns 1.0x for normal mixed days', () => {
    const sessions = [
      { durationSec: 1500, completed: true },
      { durationSec: 1500, completed: true },
      { durationSec: 300, completed: false }, // not < 300s
      { durationSec: 1500, completed: false }, // not < 300s
    ];
    expect(calculateEfficiencyMultiplier(sessions)).toBe(1.0);
  });
});

describe('Rank Engine - calculateStudyPoints', () => {
  it('calculates points with base rate and efficiency multiplier', () => {
    const res = calculateStudyPoints({
      sessionDurationSec: 3600, // 1 hour = 5.0 pts
      sessionsToday: [{ durationSec: 3600, completed: true }],
      todayTotalMinutesBefore: 0,
      todayTotalMinutesAfter: 60,
      dailyGoalMinutes: 90, // Not yet reached
    });

    expect(res.basePoints).toBe(5);
    expect(res.efficiencyMultiplier).toBe(1.3);
    // 5 * 1.3 = 6.5
    expect(res.totalGained).toBe(6.5);
    expect(res.goalBonus).toBe(0);
  });

  it('awards flat +10 points daily goal bonus upon crossing dailyGoalMinutes', () => {
    const res = calculateStudyPoints({
      sessionDurationSec: 3600, // 1 hour = 5.0 pts
      sessionsToday: [{ durationSec: 3600, completed: true }],
      todayTotalMinutesBefore: 30,
      todayTotalMinutesAfter: 90,
      dailyGoalMinutes: 60, // Crossed from 30 to 90!
    });

    // 5.0 base * 1.3 efficiency = 6.5 + 10 goal bonus = 16.5
    expect(res.basePoints).toBe(5);
    expect(res.efficiencyMultiplier).toBe(1.3);
    expect(res.goalBonus).toBe(10);
    expect(res.totalGained).toBe(16.5);
    expect(res.reasons.some((r) => r.includes('Daily Goal (60m) achieved!'))).toBe(true);
  });
});

describe('Rank Engine - applyCommitmentPenalty', () => {
  it('deducts -25 points for broken commitment', () => {
    const res = applyCommitmentPenalty(200, 25);
    expect(res.newRp).toBe(175);
    expect(res.deducted).toBe(25);
  });

  it('protects tier boundary with buffer when user was above tier floor', () => {
    // Bronze IV floor is 400. User is at 410.
    // Without buffer: 410 - 25 = 385 (would drop to Iron I).
    // With buffer: clamped at 400 (Bronze IV floor).
    const res = applyCommitmentPenalty(410, 25);
    expect(res.newRp).toBe(400);
    expect(res.deducted).toBe(10);
  });

  it('floors points at 0, never going negative', () => {
    const res = applyCommitmentPenalty(15, 25);
    expect(res.newRp).toBe(0);
    expect(res.deducted).toBe(15);
  });
});

describe('Rank Engine - evaluateDayRollover', () => {
  const baseState: RankStateData = {
    totalRp: 500,
    currentStreak: 4,
    longestStreak: 4,
    lastActiveDate: '2026-09-20',
    history: [{ date: '2026-09-20', rp: 500 }],
    logs: [],
  };

  it('CRITICAL: incurs ZERO penalty for days with NO plan set at all (no inactivity penalties)', () => {
    // 5 days passed with no planned commitments set
    const res = evaluateDayRollover(baseState, '2026-09-25', []);
    expect(res.newState.totalRp).toBe(500); // 100% preserved! Zero deduction!
    expect(res.logsAdded.length).toBe(0);
  });

  it('deducts -25 points for explicit broken commitments', () => {
    const brokenCommitments = [
      { title: 'Finish Chapter 4 reading', date: '2026-09-22' },
    ];
    const res = evaluateDayRollover(baseState, '2026-09-25', brokenCommitments);
    expect(res.newState.totalRp).toBe(475); // 500 - 25 = 475
    expect(res.logsAdded.length).toBe(1);
    expect(res.logsAdded[0].reason).toContain('Finish Chapter 4 reading');
    expect(res.logsAdded[0].deltaRp).toBe(-25);
  });

  it('maintains net-additive cumulative history curve without resetting', () => {
    const res = evaluateDayRollover(baseState, '2026-09-25', []);
    const lastHistory = res.newState.history[res.newState.history.length - 1];
    expect(lastHistory.rp).toBe(500);
  });
});

describe('Rank Engine - getWeeklyBreakdown', () => {
  it('formats weekly breakdown matching the exact requirement specification', () => {
    const logs: RankAuditLog[] = [
      {
        id: '1',
        date: '2026-09-22',
        reason: 'Focus sessions',
        deltaRp: 140,
        totalRpAfter: 640,
        basePoints: 112,
        efficiencyBonus: 18,
        goalBonus: 10,
      },
      {
        id: '2',
        date: '2026-09-22',
        reason: "Missed commitment: 'Finish Chapter 4 reading' on Tuesday",
        deltaRp: -25,
        totalRpAfter: 615,
      },
    ];

    const breakdown = getWeeklyBreakdown(logs, '2026-09-24');
    expect(breakdown.basePoints).toBe(112);
    expect(breakdown.efficiencyBonus).toBe(18);
    expect(breakdown.goalBonus).toBe(10);
    expect(breakdown.totalGained).toBe(140);
    expect(breakdown.penalties).toBe(25);
    expect(breakdown.formattedSummary).toBe(
      "This week: +140 (112 base, +18 efficiency bonus, +10 goal bonus) − 25 (missed commitment: 'Finish Chapter 4 reading' on Tuesday)."
    );
  });
});
