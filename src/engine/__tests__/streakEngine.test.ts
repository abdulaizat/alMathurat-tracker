import { describe, expect, it } from 'vitest';
import {
  computeStreaks,
  evaluateBadges,
  getDateKey,
  shiftDateKey,
  upsertStreakCompletion
} from '../streakEngine';
import type { DailyStreakRecord } from '../../types/mathurat';
import { createEmptySession } from '../recitationEngine';

function record(dateKey: string, subuh: boolean, asar: boolean): DailyStreakRecord {
  return {
    dateKey,
    subuhCompleted: subuh,
    subuhMode: subuh ? 'sughra' : null,
    asarCompleted: asar,
    asarMode: asar ? 'sughra' : null,
    totalTaps: 0,
    updatedAt: '2026-12-30T00:00:00.000Z'
  };
}

describe('streakEngine', () => {
  it('applies 04:30 fajr boundary and 00:00 midnight boundary', () => {
    const lateNight = new Date(2026, 11, 30, 0, 15);
    expect(getDateKey(lateNight, 'fajr_0430')).toBe('2026-12-29');
    expect(getDateKey(lateNight, 'midnight_0000')).toBe('2026-12-30');
    const morning = new Date(2026, 11, 30, 4, 30);
    expect(getDateKey(morning, 'fajr_0430')).toBe('2026-12-30');
  });

  it('shifts date keys across month and year boundaries', () => {
    expect(shiftDateKey('2026-01-01', -1)).toBe('2025-12-31');
    expect(shiftDateKey('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('computes current, best, and full-day streaks with missed days', () => {
    const today = '2026-12-30';
    const records = [
      record('2026-12-24', true, false),
      record('2026-12-25', true, true),
      record('2026-12-26', true, false),
      record('2026-12-27', false, false),
      record('2026-12-28', true, false),
      record('2026-12-29', true, true),
      record('2026-12-30', false, true)
    ];
    const summary = computeStreaks(records, today);
    expect(summary.currentStreak).toBe(3);
    expect(summary.bestStreak).toBe(3);
    expect(summary.fullDayCurrentStreak).toBe(1);
    expect(summary.totalSessionsCompleted).toBe(8);
  });

  it('keeps current streak alive before today is complete', () => {
    const records = [record('2026-12-28', true, false), record('2026-12-29', true, false)];
    const summary = computeStreaks(records, '2026-12-30');
    expect(summary.currentStreak).toBe(2);
  });

  it('upserts Subuh and Asar completion for the same day', () => {
    let day = upsertStreakCompletion(undefined, '2026-12-30', 'subuh', 'sughra', 25);
    day = upsertStreakCompletion(day, '2026-12-30', 'asar', 'kubra', 40);
    expect(day.subuhCompleted).toBe(true);
    expect(day.asarCompleted).toBe(true);
    expect(day.subuhMode).toBe('sughra');
    expect(day.asarMode).toBe('kubra');
    expect(day.totalTaps).toBe(65);
  });

  it('unlocks badges idempotently', () => {
    const streaks = [
      record('2026-12-28', true, true),
      record('2026-12-29', true, false),
      record('2026-12-30', true, false)
    ];
    const sessions = [
      { ...createEmptySession('2026-12-28', 'subuh', 'kubra'), completedAt: '2026-12-28T01:00:00.000Z' }
    ];
    const first = evaluateBadges(streaks, sessions, [], '2026-12-30');
    const ids = first.map((badge) => badge.badgeId).sort();
    expect(ids).toEqual(['first-asar', 'first-subuh', 'kubra-hero', 'streak-3']);
    const second = evaluateBadges(streaks, sessions, first, '2026-12-30');
    expect(second).toEqual([]);
  });

  it('unlocks 7-day and 30-day streak badges', () => {
    const records: DailyStreakRecord[] = [];
    for (let i = 0; i < 30; i += 1) {
      records.push(record(shiftDateKey('2026-12-30', -i), true, false));
    }
    const unlocked = evaluateBadges(records, [], [], '2026-12-30');
    const ids = unlocked.map((badge) => badge.badgeId).sort();
    expect(ids).toContain('streak-7');
    expect(ids).toContain('streak-30');
    expect(ids).toContain('streak-3');
  });
});
