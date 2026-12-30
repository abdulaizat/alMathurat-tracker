import type {
  BadgeRecord,
  DailyStreakRecord,
  ExportPayloadV1,
  ExportPayloadV2,
  ImportSummary,
  LegacyUserPreferencesV1,
  RecitationSession,
  UserPreferences
} from '../types/mathurat';
import { DEFAULT_PREFERENCES } from './db';
import { migrateExportV1ToV2, migratePreferencesV1ToV2 } from './migration';
import type { TranslationKey } from '../i18n/strings';
import {
  getAllBadges,
  getAllSessions,
  getAllStreaks,
  getPreferences,
  saveBadge,
  saveDailyStreak,
  savePreferences,
  saveSession,
  setStorageAdapter,
  clearAllData
} from './repository';

export async function exportAllData(): Promise<ExportPayloadV2> {
  const [sessions, streaks, badges] = await Promise.all([
    getAllSessions(),
    getAllStreaks(),
    getAllBadges()
  ]);
  return {
    app: 'nurmathurat-ceria',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    preferences: getPreferences(),
    sessions,
    streaks,
    badges
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSession(value: unknown): value is RecitationSession {
  if (!isObject(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.dateKey === 'string' &&
    (value.slot === 'subuh' || value.slot === 'asar') &&
    (value.activeMode === 'sughra' || value.activeMode === 'kubra') &&
    isObject(value.items)
  );
}

function isStreak(value: unknown): value is DailyStreakRecord {
  if (!isObject(value)) return false;
  return (
    typeof value.dateKey === 'string' &&
    typeof value.subuhCompleted === 'boolean' &&
    typeof value.asarCompleted === 'boolean'
  );
}

function isBadge(value: unknown): value is BadgeRecord {
  if (!isObject(value)) return false;
  return typeof value.badgeId === 'string' && typeof value.unlockedAt === 'string';
}

function buildV2Preferences(raw: unknown): UserPreferences {
  if (!isObject(raw)) return { ...DEFAULT_PREFERENCES };
  if (raw.schemaVersion === 1 || 'showMalay' in raw || 'showEnglish' in raw) {
    const legacy: LegacyUserPreferencesV1 = {
      ...DEFAULT_PREFERENCES,
      ...(raw as Partial<LegacyUserPreferencesV1>),
      schemaVersion: 1,
      showMalay: typeof raw.showMalay === 'boolean' ? raw.showMalay : true,
      showEnglish: typeof raw.showEnglish === 'boolean' ? raw.showEnglish : false
    };
    return migratePreferencesV1ToV2(legacy);
  }
  const rawPrefs = raw as Partial<UserPreferences>;
  return {
    ...DEFAULT_PREFERENCES,
    ...rawPrefs,
    schemaVersion: 2,
    translationLanguageMode:
      rawPrefs.translationLanguageMode === 'ar-en' ? 'ar-en' : 'ar-ms',
    themeMode: rawPrefs.themeMode === 'dark' ? 'dark' : 'light',
    translationPosition: rawPrefs.translationPosition === 'inline' ? 'inline' : 'below'
  };
}

export function validateImportPayload(
  raw: unknown
):
  | { ok: true; payload: ExportPayloadV2; migratedFromV1: boolean }
  | { ok: false; errorKey: TranslationKey } {
  if (!isObject(raw)) {
    return { ok: false, errorKey: 'errNotJson' };
  }
  if (raw.app !== 'nurmathurat-ceria') {
    return { ok: false, errorKey: 'errWrongApp' };
  }
  if (raw.schemaVersion !== 1 && raw.schemaVersion !== 2) {
    return { ok: false, errorKey: 'errVersion' };
  }
  if (!Array.isArray(raw.sessions) || !Array.isArray(raw.streaks) || !Array.isArray(raw.badges)) {
    return { ok: false, errorKey: 'errIncomplete' };
  }
  if (!raw.sessions.every(isSession)) {
    return { ok: false, errorKey: 'errSessions' };
  }
  if (!raw.streaks.every(isStreak)) {
    return { ok: false, errorKey: 'errStreaks' };
  }
  if (!raw.badges.every(isBadge)) {
    return { ok: false, errorKey: 'errBadges' };
  }
  const exportedAt = typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString();
  if (raw.schemaVersion === 1) {
    const rawPrefs = isObject(raw.preferences) ? raw.preferences : {};
    const legacyPrefs: LegacyUserPreferencesV1 = {
      ...DEFAULT_PREFERENCES,
      showMalay: true,
      showEnglish: false,
      ...(rawPrefs as Partial<LegacyUserPreferencesV1>),
      schemaVersion: 1
    };
    const legacy: ExportPayloadV1 = {
      app: 'nurmathurat-ceria',
      schemaVersion: 1,
      exportedAt,
      preferences: legacyPrefs,
      sessions: raw.sessions as RecitationSession[],
      streaks: raw.streaks as DailyStreakRecord[],
      badges: raw.badges as BadgeRecord[]
    };
    return { ok: true, payload: migrateExportV1ToV2(legacy), migratedFromV1: true };
  }
  return {
    ok: true,
    payload: {
      app: 'nurmathurat-ceria',
      schemaVersion: 2,
      exportedAt,
      preferences: buildV2Preferences(raw.preferences),
      sessions: raw.sessions as RecitationSession[],
      streaks: raw.streaks as DailyStreakRecord[],
      badges: raw.badges as BadgeRecord[]
    },
    migratedFromV1: false
  };
}

export function parseImportJson(
  text: string
):
  | { ok: true; payload: ExportPayloadV2; migratedFromV1: boolean }
  | { ok: false; errorKey: TranslationKey } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, errorKey: 'errNotJson' };
  }
  return validateImportPayload(parsed);
}

export async function importAllData(
  payload: ExportPayloadV2,
  strategy: 'merge' | 'replace'
): Promise<ImportSummary> {
  if (strategy === 'replace') {
    await clearAllData();
  }
  await savePreferences(payload.preferences);
  for (const session of payload.sessions) {
    await saveSession(session);
  }
  for (const streak of payload.streaks) {
    await saveDailyStreak(streak);
  }
  for (const badge of payload.badges) {
    await saveBadge(badge);
  }
  return {
    sessions: payload.sessions.length,
    streaks: payload.streaks.length,
    badges: payload.badges.length,
    preferences: true
  };
}

export { setStorageAdapter };
