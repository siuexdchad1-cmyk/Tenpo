import { describe, it, expect } from 'vitest';
import {
  calculateTierAndDivision,
  getStreakMultiplier,
  calculateStudyRpGains,
  evaluateLazyDayRollover,
  RankStateData,
} from '../../lib/rank';

describe('Rank Engine - calculateTierAndDivision', () => {
  it('correctly maps 0 RP to Seed 1', () => {
    const res = calculateTierAndDivision(0);
    expect(res.tier).toBe('Seed');
    expect(res.division).toBe(1);
    expect(res.rpInDivision).toBe(0);
    expect(res.totalRp).toBe(0);
  });

  it('correctly maps division steps within Seed tier', () => {
    const div2 = calculateTierAndDivision(145);
    expect(div2.tier).toBe('Seed');
    expect(div2.division).toBe(2);
    expect(div2.rpInDivision).toBe(45);

    const div3 = calculateTierAndDivision(299);
    expect(div3.tier).toBe('Seed');
    expect(div3.division).toBe(3);
    expect(div3.rpInDivision).toBe(99);
  });

  it('correctly transitions across all tiers', () => {
    expect(calculateTierAndDivision(300).tier).toBe('Sprout');
    expect(calculateTierAndDivision(600).tier).toBe('Bronze');
    expect(calculateTierAndDivision(900).tier).toBe('Silver');
    expect(calculateTierAndDivision(1200).tier).toBe('Gold');
    expect(calculateTierAndDivision(1500).tier).toBe('Platinum');
    expect(calculateTierAndDivision(1800).tier).toBe('Diamond');
    expect(calculateTierAndDivision(2100).tier).toBe('Ascendant');
    expect(calculateTierAndDivision(2400).tier).toBe('Radiant');
  });

  it('handles Radiant peak division and cap', () => {
    const radiant = calculateTierAndDivision(2550);
    expect(radiant.tier).toBe('Radiant');
    expect(radiant.division).toBe(1);
    expect(radiant.totalRp).toBe(2550);
  });

  it('handles negative or invalid values gracefully', () => {
    const negative = calculateTierAndDivision(-50);
    expect(negative.tier).toBe('Seed');
    expect(negative.division).toBe(1);
    expect(negative.totalRp).toBe(0);
  });
});

describe('Rank Engine - getStreakMultiplier', () => {
  it('returns 1.0 for streaks under 3 days', () => {
    expect(getStreakMultiplier(0)).toBe(1.0);
    expect(getStreakMultiplier(1)).toBe(1.0);
    expect(getStreakMultiplier(2)).toBe(1.0);
  });

  it('returns 1.1 for 3-6 days', () => {
    expect(getStreakMultiplier(3)).toBe(1.1);
    expect(getStreakMultiplier(6)).toBe(1.1);
  });

  it('returns 1.25 for 7-13 days', () => {
    expect(getStreakMultiplier(7)).toBe(1.25);
    expect(getStreakMultiplier(13)).toBe(1.25);
  });

  it('returns 1.5 for 14-29 days', () => {
    expect(getStreakMultiplier(14)).toBe(1.5);
    expect(getStreakMultiplier(29)).toBe(1.5);
  });

  it('returns 2.0 for 30+ days', () => {
    expect(getStreakMultiplier(30)).toBe(2.0);
    expect(getStreakMultiplier(100)).toBe(2.0);
  });
});

describe('Rank Engine - calculateStudyRpGains', () => {
  it('awards +5 RP when reaching the first 10 minutes of study', () => {
    const res = calculateStudyRpGains({
      todayTotalMinutesBefore: 0,
      todayTotalMinutesAfter: 15,
      dailyGoalMinutes: 60,
      currentStreak: 1,
    });
    expect(res.baseRp).toBe(5);
    expect(res.finalRp).toBe(5);
  });

  it('awards +15 RP when hitting the daily goal', () => {
    const res = calculateStudyRpGains({
      todayTotalMinutesBefore: 40,
      todayTotalMinutesAfter: 60,
      dailyGoalMinutes: 60,
      currentStreak: 1,
    });
    expect(res.baseRp).toBe(15);
    expect(res.finalRp).toBe(15);
  });

  it('awards both +5 and +15 RP if a single session crosses both milestones', () => {
    const res = calculateStudyRpGains({
      todayTotalMinutesBefore: 0,
      todayTotalMinutesAfter: 60,
      dailyGoalMinutes: 60,
      currentStreak: 1,
    });
    // +5 (10m) + +15 (60m) = 20 RP
    expect(res.baseRp).toBe(20);
    expect(res.finalRp).toBe(20);
  });

  it('awards +5 RP per extra 30 min beyond goal, capped at +20 RP/day', () => {
    // 60m goal, studying 120m extra (4 blocks of 30m = 20 RP max)
    const res = calculateStudyRpGains({
      todayTotalMinutesBefore: 60,
      todayTotalMinutesAfter: 180, // +120 mins = 4 blocks = +20 RP
      dailyGoalMinutes: 60,
      currentStreak: 1,
    });
    expect(res.baseRp).toBe(20);

    // Studying even more beyond 4 blocks does not exceed +20 RP bonus
    const extraRes = calculateStudyRpGains({
      todayTotalMinutesBefore: 180,
      todayTotalMinutesAfter: 300,
      dailyGoalMinutes: 60,
      currentStreak: 1,
    });
    expect(extraRes.baseRp).toBe(0);
  });

  it('applies streak multiplier to study gains', () => {
    const res = calculateStudyRpGains({
      todayTotalMinutesBefore: 0,
      todayTotalMinutesAfter: 60,
      dailyGoalMinutes: 60,
      currentStreak: 7, // 1.25x
    });
    // 20 * 1.25 = 25 RP
    expect(res.baseRp).toBe(20);
    expect(res.multiplier).toBe(1.25);
    expect(res.finalRp).toBe(25);
  });
});

describe('Rank Engine - evaluateLazyDayRollover', () => {
  const baseState: RankStateData = {
    totalRp: 200,
    currentStreak: 5,
    longestStreak: 5,
    lastActiveDate: '2026-09-20',
    shieldUntil: null,
    restTokens: 1,
    history: [{ date: '2026-09-20', rp: 200 }],
    logs: [],
  };

  it('does nothing if opening on the exact same date', () => {
    const res = evaluateLazyDayRollover(baseState, '2026-09-20');
    expect(res.newState.totalRp).toBe(200);
    expect(res.newState.currentStreak).toBe(5);
    expect(res.logsAdded.length).toBe(0);
  });

  it('does nothing if opening on consecutive day (day diff = 1, days missed = 0)', () => {
    const res = evaluateLazyDayRollover(baseState, '2026-09-21');
    expect(res.newState.totalRp).toBe(200);
    expect(res.newState.currentStreak).toBe(5);
    expect(res.logsAdded.length).toBe(0);
  });

  it('consumes a weekly rest token for 1 missed day without breaking streak or deducting RP', () => {
    // 2026-09-20 to 2026-09-22 = 1 missed day (the 21st)
    const res = evaluateLazyDayRollover(baseState, '2026-09-22');
    expect(res.newState.totalRp).toBe(200);
    expect(res.newState.currentStreak).toBe(5); // Streak protected!
    expect(res.newState.restTokens).toBe(0); // Token consumed
    expect(res.logsAdded[0].reason).toContain('Rest Day Token applied');
  });

  it('penalizes -15 RP and resets streak if 1 day missed and rest tokens is 0', () => {
    const stateNoToken: RankStateData = { ...baseState, restTokens: 0 };
    const res = evaluateLazyDayRollover(stateNoToken, '2026-09-22');
    expect(res.newState.totalRp).toBe(185); // -15 RP
    expect(res.newState.currentStreak).toBe(0); // Streak broken
    expect(res.logsAdded[0].deltaRp).toBe(-15);
  });

  it('caps penalty at -50 RP maximum for a fully missed week', () => {
    // 10 days missed (raw penalty would be 150 RP)
    const res = evaluateLazyDayRollover(baseState, '2026-10-01');
    expect(res.newState.totalRp).toBe(150); // 200 - 50 = 150 RP
    expect(res.newState.currentStreak).toBe(0);
    expect(res.logsAdded[0].deltaRp).toBe(-50);
  });

  it('absorbs penalty when demotion shield is active', () => {
    const shieldedState: RankStateData = {
      ...baseState,
      restTokens: 0,
      shieldUntil: '2026-09-25',
    };
    const res = evaluateLazyDayRollover(shieldedState, '2026-09-23');
    expect(res.newState.totalRp).toBe(200); // 0 RP lost
    expect(res.logsAdded[0].reason).toContain('Demotion Shield active');
  });

  it('never drops total RP below Seed 1 floor (0 RP)', () => {
    const lowState: RankStateData = { ...baseState, totalRp: 20, restTokens: 0 };
    const res = evaluateLazyDayRollover(lowState, '2026-09-25');
    expect(res.newState.totalRp).toBe(0); // Floor at 0
  });
});
