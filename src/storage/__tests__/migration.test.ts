import { describe, expect, it, beforeEach } from 'vitest';
import type { ExportPayloadV1, LegacyUserPreferencesV1 } from '../../types/mathurat';
import { migrateExportV1ToV2, migratePreferencesV1ToV2 } from '../migration';
import { validateImportPayload } from '../backupService';
import { getPreferences } from '../repository';

const baseV1: LegacyUserPreferencesV1 = {
  schemaVersion: 1,
  defaultMode: 'sughra',
  showRumi: true,
  showMalay: true,
  showEnglish: false,
  arabicFontScale: 'md',
  autoAdvance: true,
  soundEnabled: true,
  hapticsEnabled: true,
  wakeLockEnabled: true,
  tapDebounceMs: 80,
  dayBoundaryMode: 'fajr_0430'
};

describe('v1 -> v2 migration truth table (T-035)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('maps all 4 (showMalay, showEnglish) combinations deterministically', () => {
    const cases: Array<[boolean, boolean, 'ar-ms' | 'ar-en']> = [
      [true, false, 'ar-ms'],
      [false, true, 'ar-en'],
      [true, true, 'ar-ms'],
      [false, false, 'ar-ms']
    ];
    for (const [showMalay, showEnglish, expected] of cases) {
      for (const showRumi of [true, false]) {
        const migrated = migratePreferencesV1ToV2({
          ...baseV1,
          showMalay,
          showEnglish,
          showRumi
        });
        expect(migrated.schemaVersion).toBe(2);
        expect(migrated.translationLanguageMode).toBe(expected);
        expect(migrated.showRumi).toBe(showRumi);
        expect('showMalay' in migrated).toBe(false);
        expect('showEnglish' in migrated).toBe(false);
      }
    }
  });

  it('upgrades stored v1 preferences on synchronous boot read', () => {
    localStorage.setItem(
      'nmc:v1:prefs',
      JSON.stringify({ ...baseV1, showMalay: false, showEnglish: true, showRumi: false })
    );
    const prefs = getPreferences();
    expect(prefs.schemaVersion).toBe(2);
    expect(prefs.translationLanguageMode).toBe('ar-en');
    expect(prefs.showRumi).toBe(false);
    expect(localStorage.getItem('nmc:v1:lang')).toBe('ar-en');
    const stored = JSON.parse(localStorage.getItem('nmc:v1:prefs') ?? '{}');
    expect(stored.schemaVersion).toBe(2);
  });

  it('imports ExportPayloadV1 as ExportPayloadV2 with zero data loss', () => {
    const payloadV1: ExportPayloadV1 = {
      app: 'nurmathurat-ceria',
      schemaVersion: 1,
      exportedAt: '2026-12-01T00:00:00.000Z',
      preferences: { ...baseV1, showMalay: false, showEnglish: true },
      sessions: [
        {
          id: '2026-12-01:subuh',
          schemaVersion: 1,
          dateKey: '2026-12-01',
          slot: 'subuh',
          activeMode: 'sughra',
          activeItemId: 'alm-01-fatihah',
          items: {
            'alm-01-fatihah': {
              itemId: 'alm-01-fatihah',
              count: 1,
              targetCount: 1,
              completedAt: '2026-12-01T00:10:00.000Z'
            }
          },
          startedAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-01T00:10:00.000Z',
          completedAt: null
        }
      ],
      streaks: [
        {
          dateKey: '2026-12-01',
          subuhCompleted: true,
          subuhMode: 'sughra',
          asarCompleted: false,
          asarMode: null,
          totalTaps: 1,
          updatedAt: '2026-12-01T00:10:00.000Z'
        }
      ],
      badges: [{ badgeId: 'first-subuh', unlockedAt: '2026-12-01T00:10:00.000Z' }]
    };
    const result = validateImportPayload(payloadV1);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.migratedFromV1).toBe(true);
    expect(result.payload.schemaVersion).toBe(2);
    expect(result.payload.preferences.translationLanguageMode).toBe('ar-en');
    expect(result.payload.sessions).toHaveLength(1);
    expect(result.payload.sessions[0].items['alm-01-fatihah'].count).toBe(1);
    expect(result.payload.streaks).toHaveLength(1);
    expect(result.payload.badges).toHaveLength(1);
    const direct = migrateExportV1ToV2(payloadV1);
    expect(direct.preferences.translationLanguageMode).toBe('ar-en');
  });

  it('accepts ExportPayloadV2 without migration flag', () => {
    const v2 = migrateExportV1ToV2({
      app: 'nurmathurat-ceria',
      schemaVersion: 1,
      exportedAt: '2026-12-01T00:00:00.000Z',
      preferences: baseV1,
      sessions: [],
      streaks: [],
      badges: []
    });
    const result = validateImportPayload(v2);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.migratedFromV1).toBe(false);
    expect(result.payload.schemaVersion).toBe(2);
  });
});
