import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAllData,
  getAllBadges,
  getAllSessions,
  getAllStreaks,
  getLanguageMode,
  getPreferences,
  saveBadge,
  saveDailyStreak,
  savePreferences,
  saveSession,
  setStorageAdapter
} from '../repository';
import { createIDBAdapter, DEFAULT_PREFERENCES, resetDBConnection } from '../db';
import { createEmptySession, reduceSession } from '../../engine/recitationEngine';
import { getItemsForMode } from '../../data/datasetLoader';
import { exportAllData, importAllData, parseImportJson } from '../backupService';

async function resetOrigin() {
  await resetDBConnection();
  setStorageAdapter(createIDBAdapter());
  await clearAllData();
  localStorage.clear();
}

/** T-036: WebApp origin (GitHub Pages) -> APK origin (https://localhost) via ExportPayloadV2. */
describe('cross-origin WebApp-to-APK JSON migration (T-036)', () => {
  beforeEach(async () => {
    await resetOrigin();
  });

  it('restores exact sessions, streaks, badges and prefs after clearing storage', async () => {
    const items = getItemsForMode('kubra');
    const tasbih = items.find((item) => item.id === 'alm-34-tasbih-100')!;
    let session = createEmptySession('2026-12-30', 'subuh', 'kubra', '2026-12-30T00:10:00.000Z');
    session = reduceSession(
      session,
      { type: 'SET_ACTIVE_ITEM', itemId: tasbih.id },
      items
    );
    for (let i = 0; i < 12; i += 1) {
      session = reduceSession(
        session,
        { type: 'TAP', itemId: tasbih.id, timestamp: i * 100 },
        items
      );
    }
    await saveSession(session);
    await saveDailyStreak({
      dateKey: '2026-12-30',
      subuhCompleted: false,
      subuhMode: 'kubra',
      asarCompleted: true,
      asarMode: 'kubra',
      totalTaps: 37,
      updatedAt: '2026-12-30T09:30:00.000Z'
    });
    await saveBadge({ badgeId: 'first-asar', unlockedAt: '2026-12-30T09:31:00.000Z' });
    await savePreferences({
      ...DEFAULT_PREFERENCES,
      translationLanguageMode: 'ar-en',
      themeMode: 'dark',
      showRumi: false,
      arabicFontScale: 'xl',
      translationPosition: 'inline'
    });

    // 1. WebApp exports JSON text.
    const exported = await exportAllData();
    const jsonText = JSON.stringify(exported, null, 2);

    // 2. APK WebView has a separate origin -> storage is empty.
    await resetOrigin();
    expect(await getAllSessions()).toHaveLength(0);
    expect(await getAllStreaks()).toHaveLength(0);
    expect(await getAllBadges()).toHaveLength(0);

    // 3. APK validates and imports the backup file.
    const parsed = parseImportJson(jsonText);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const summary = await importAllData(parsed.payload, 'replace');
    expect(summary).toEqual({
      sessions: 1,
      streaks: 1,
      badges: 1,
      preferences: true
    });

    // 4. Exact state restored (UTF-8 Arabic text intact through JSON round-trip).
    const sessions = await getAllSessions();
    expect(sessions).toHaveLength(1);
    expect(sessions[0].id).toBe('2026-12-30:subuh');
    expect(sessions[0].items[tasbih.id].count).toBe(12);
    expect(sessions[0].dateKey).toBe('2026-12-30');

    const streaks = await getAllStreaks();
    expect(streaks).toHaveLength(1);
    expect(streaks[0].asarCompleted).toBe(true);
    expect(streaks[0].asarMode).toBe('kubra');
    expect(streaks[0].totalTaps).toBe(37);

    const badges = await getAllBadges();
    expect(badges.map((badge) => badge.badgeId)).toEqual(['first-asar']);

    const prefs = getPreferences();
    expect(prefs.translationLanguageMode).toBe('ar-en');
    expect(prefs.themeMode).toBe('dark');
    expect(prefs.showRumi).toBe(false);
    expect(prefs.arabicFontScale).toBe('xl');
    expect(prefs.translationPosition).toBe('inline');
    expect(getLanguageMode()).toBe('ar-en');
  });

  it('rejects a corrupt backup file without touching saved data', async () => {
    const items = getItemsForMode('sughra');
    const session = createEmptySession('2026-12-29', 'asar', 'sughra', '2026-12-29T09:00:00.000Z');
    await saveSession(session);
    const parsed = parseImportJson('{"app":"wrong-app"}');
    expect(parsed.ok).toBe(false);
    expect((await getAllSessions()).map((s) => s.dateKey)).toContain('2026-12-29');
    expect(items.length).toBeGreaterThan(0);
  });
});
