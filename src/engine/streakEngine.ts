import type {
  BadgeCriteria,
  BadgeDefinition,
  BadgeRecord,
  DailyStreakRecord,
  ReadingMode,
  RecitationSession
} from '../types/mathurat';
import { BADGES } from '../data/datasetLoader';

const BADGE_CRITERIA: Record<string, BadgeCriteria> = {
  'first-subuh': 'first_subuh',
  'first-asar': 'first_asar',
  'streak-3': 'streak_3',
  'streak-7': 'streak_7',
  'kubra-hero': 'kubra_complete',
  'streak-30': 'streak_30'
};

export function pad2(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Returns the logical day key, adjusted by the configured day boundary.
 * Default boundary is 04:30 local time so late-night recitation counts for the prior day.
 */
export function getDateKey(
  now: Date = new Date(),
  dayBoundaryMode: 'fajr_0430' | 'midnight_0000' = 'fajr_0430'
): string {
  const adjusted = new Date(now.getTime());
  if (dayBoundaryMode === 'fajr_0430') {
    const minutes = adjusted.getHours() * 60 + adjusted.getMinutes();
    if (minutes < 270) {
      adjusted.setDate(adjusted.getDate() - 1);
    }
  }
  return formatDateKey(adjusted);
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDateKey(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return formatDateKey(date);
}

export function isDayComplete(record: DailyStreakRecord | undefined): boolean {
  return Boolean(record && (record.subuhCompleted || record.asarCompleted));
}

export function isFullDayComplete(record: DailyStreakRecord | undefined): boolean {
  return Boolean(record && record.subuhCompleted && record.asarCompleted);
}

export interface StreakSummary {
  currentStreak: number;
  bestStreak: number;
  fullDayCurrentStreak: number;
  fullDayBestStreak: number;
  totalSessionsCompleted: number;
}

function consecutiveRun(lengths: Map<string, boolean>, startKey: string): number {
  let run = 0;
  let cursor = startKey;
  while (lengths.get(cursor)) {
    run += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return run;
}

export function computeStreaks(records: DailyStreakRecord[], todayKey: string): StreakSummary {
  const anyDay = new Map<string, boolean>();
  const fullDay = new Map<string, boolean>();
  let totalSessionsCompleted = 0;
  for (const record of records) {
    anyDay.set(record.dateKey, record.subuhCompleted || record.asarCompleted);
    fullDay.set(record.dateKey, record.subuhCompleted && record.asarCompleted);
    if (record.subuhCompleted) totalSessionsCompleted += 1;
    if (record.asarCompleted) totalSessionsCompleted += 1;
  }

  // Current streak: count back from today, or from yesterday if today not yet started.
  const currentStart = anyDay.get(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  const currentStreak = consecutiveRun(anyDay, currentStart);
  const fullDayStart = fullDay.get(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  const fullDayCurrentStreak = consecutiveRun(fullDay, fullDayStart);

  const sortedKeys = [...anyDay.keys()].filter((key) => anyDay.get(key)).sort();
  let bestStreak = 0;
  for (const key of sortedKeys) {
    bestStreak = Math.max(bestStreak, consecutiveRun(anyDay, key));
  }
  const fullKeys = [...fullDay.keys()].filter((key) => fullDay.get(key)).sort();
  let fullDayBestStreak = 0;
  for (const key of fullKeys) {
    fullDayBestStreak = Math.max(fullDayBestStreak, consecutiveRun(fullDay, key));
  }

  return {
    currentStreak,
    bestStreak,
    fullDayCurrentStreak,
    fullDayBestStreak,
    totalSessionsCompleted
  };
}

export function upsertStreakCompletion(
  existing: DailyStreakRecord | undefined,
  dateKey: string,
  slot: 'subuh' | 'asar',
  mode: ReadingMode,
  addedTaps: number,
  now: string = new Date().toISOString()
): DailyStreakRecord {
  const base: DailyStreakRecord = existing ?? {
    dateKey,
    subuhCompleted: false,
    subuhMode: null,
    asarCompleted: false,
    asarMode: null,
    totalTaps: 0,
    updatedAt: now
  };
  return {
    ...base,
    subuhCompleted: slot === 'subuh' ? true : base.subuhCompleted,
    subuhMode: slot === 'subuh' ? mode : base.subuhMode,
    asarCompleted: slot === 'asar' ? true : base.asarCompleted,
    asarMode: slot === 'asar' ? mode : base.asarMode,
    totalTaps: base.totalTaps + addedTaps,
    updatedAt: now
  };
}

export function evaluateBadges(
  streaks: DailyStreakRecord[],
  sessions: RecitationSession[],
  existingBadges: BadgeRecord[],
  todayKey: string,
  definitions: BadgeDefinition[] = BADGES
): BadgeRecord[] {
  const owned = new Set(existingBadges.map((badge) => badge.badgeId));
  const summary = computeStreaks(streaks, todayKey);
  const streakReach = Math.max(summary.currentStreak, summary.bestStreak);
  const hasSubuh = streaks.some((record) => record.subuhCompleted);
  const hasAsar = streaks.some((record) => record.asarCompleted);
  const hasKubra =
    streaks.some((record) => record.subuhCompleted && record.subuhMode === 'kubra') ||
    streaks.some((record) => record.asarCompleted && record.asarMode === 'kubra') ||
    sessions.some((session) => session.activeMode === 'kubra' && session.completedAt !== null);

  const unlocked: BadgeRecord[] = [];
  const now = new Date().toISOString();
  for (const definition of definitions) {
    if (owned.has(definition.badgeId)) continue;
    const criteria = BADGE_CRITERIA[definition.badgeId];
    let earned = false;
    switch (criteria) {
      case 'first_subuh':
        earned = hasSubuh;
        break;
      case 'first_asar':
        earned = hasAsar;
        break;
      case 'streak_3':
        earned = streakReach >= 3;
        break;
      case 'streak_7':
        earned = streakReach >= 7;
        break;
      case 'streak_30':
        earned = streakReach >= 30;
        break;
      case 'kubra_complete':
        earned = hasKubra;
        break;
      default:
        earned = false;
    }
    if (earned) {
      unlocked.push({ badgeId: definition.badgeId, unlockedAt: now });
    }
  }
  return unlocked;
}
