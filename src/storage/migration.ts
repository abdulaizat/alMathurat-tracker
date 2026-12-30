import type {
  ExportPayloadV1,
  ExportPayloadV2,
  LegacyUserPreferencesV1,
  TranslationLanguageMode,
  UserPreferences
} from '../types/mathurat';

export const DEFAULT_TRANSLATION_LANGUAGE_MODE: TranslationLanguageMode = 'ar-ms';

/**
 * Deterministic v1 -> v2 migration truth table:
 * showMalay=true,  showEnglish=false -> ar-ms
 * showMalay=false, showEnglish=true  -> ar-en
 * showMalay=true,  showEnglish=true  -> ar-ms
 * showMalay=false, showEnglish=false -> ar-ms
 * showRumi is preserved verbatim.
 */
export function migratePreferencesV1ToV2(v1: LegacyUserPreferencesV1): UserPreferences {
  const translationLanguageMode: TranslationLanguageMode =
    !v1.showMalay && v1.showEnglish ? 'ar-en' : 'ar-ms';
  return {
    schemaVersion: 2,
    defaultMode: v1.defaultMode,
    translationLanguageMode,
    showRumi: v1.showRumi,
    arabicFontScale: v1.arabicFontScale,
    autoAdvance: v1.autoAdvance,
    soundEnabled: v1.soundEnabled,
    hapticsEnabled: v1.hapticsEnabled,
    wakeLockEnabled: v1.wakeLockEnabled,
    tapDebounceMs: v1.tapDebounceMs,
    dayBoundaryMode: v1.dayBoundaryMode,
    themeMode: 'light',
    translationPosition: 'below'
  };
}

export function migrateExportV1ToV2(payload: ExportPayloadV1): ExportPayloadV2 {
  return {
    app: 'nurmathurat-ceria',
    schemaVersion: 2,
    exportedAt: payload.exportedAt,
    preferences: migratePreferencesV1ToV2(payload.preferences),
    sessions: payload.sessions,
    streaks: payload.streaks,
    badges: payload.badges
  };
}
