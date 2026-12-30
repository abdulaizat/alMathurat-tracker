import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAllData,
  getAllBadges,
  getAllSessions,
  getAllStreaks,
  getLanguageMode,
  getPreferences,
  getSession,
  saveBadge,
  saveDailyStreak,
  savePreferences,
  saveSession,
  setStorageAdapter
} from '../repository';
import { createIDBAdapter, DEFAULT_PREFERENCES, resetDBConnection } from '../db';
import { createEmptySession, reduceSession } from '../../engine/recitationEngine';
import { getItemsForMode } from '../../data/datasetLoader';
import {
  exportAllData,
  importAllData,
  parseImportJson,
  validateImportPayload
} from '../backupService';

async function freshIDB() {
  await resetDBConnection();
  setStorageAdapter(createIDBAdapter());
  await clearAllData();
  localStorage.clear();
}

describe('offline persistence (PoC-3)', () => {
  beforeEach(async () => {
    await freshIDB();
  });

  it('restores exact active item, partial count, slot, mode and language after reload', async () => {
    const items = getItemsForMode('kubra');
    let session = createEmptySession('2026-12-30', 'asar', 'kubra', '2026-12-30T08:00:00.000Z');
    const tasbih = items.find((item) => item.id === 'alm-34-tasbih-100')!;
    session = reduceSession(
      session,
      { type: 'SET_ACTIVE_ITEM', itemId: tasbih.id },
      items
    );
    for (let i = 0; i < 47; i += 1) {
      session = reduceSession(session, { type: 'TAP', itemId: tasbih.id, timestamp: i * 100 }, items);
    }
    session = { ...session, activeItemId: tasbih.id };
    await saveSession(session);
    await savePreferences({
      ...DEFAULT_PREFERENCES,
      translationLanguageMode: 'ar-en',
      showRumi: false
    });
    const streak = {
      dateKey: '2026-12-30',
      subuhCompleted: true,
      subuhMode: 'sughra' as const,
      asarCompleted: false,
      asarMode: null,
      totalTaps: 20,
      updatedAt: '2026-12-30T08:00:00.000Z'
    };
    await saveDailyStreak(streak);
    await saveBadge({ badgeId: 'first-subuh', unlockedAt: '2026-12-30T08:00:00.000Z' });

    // Simulate reload: reset in-memory module connection, keep localStorage hot-cache.
    await resetDBConnection();
    setStorageAdapter(createIDBAdapter());

    const loaded = await getSession('2026-12-30', 'asar');
    expect(loaded).not.toBeNull();
    expect(loaded?.activeItemId).toBe('alm-34-tasbih-100');
    expect(loaded?.items['alm-34-tasbih-100'].count).toBe(47);
    expect(loaded?.slot).toBe('asar');
    expect(loaded?.activeMode).toBe('kubra');
    const prefs = getPreferences();
    expect(prefs.translationLanguageMode).toBe('ar-en');
    expect(prefs.showRumi).toBe(false);
    expect(getLanguageMode()).toBe('ar-en');
    expect(await getAllStreaks()).toHaveLength(1);
    expect(await getAllBadges()).toHaveLength(1);
  });

  it('export -> clear -> import round-trip is lossless', async () => {
    const items = getItemsForMode('sughra');
    const session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    const tapped = reduceSession(
      session,
      { type: 'TAP', itemId: items[1].id, timestamp: 1 },
      items
    );
    await saveSession(tapped);
    await savePreferences({ ...DEFAULT_PREFERENCES, translationLanguageMode: 'ar-en' });
    await saveDailyStreak({
      dateKey: '2026-12-30',
      subuhCompleted: true,
      subuhMode: 'sughra',
      asarCompleted: false,
      asarMode: null,
      totalTaps: 1,
      updatedAt: '2026-12-30T01:00:00.000Z'
    });
    await saveBadge({ badgeId: 'first-subuh', unlockedAt: '2026-12-30T01:00:00.000Z' });

    const exported = await exportAllData();
    expect(exported.schemaVersion).toBe(2);
    expect(exported.preferences.translationLanguageMode).toBe('ar-en');
    const json = JSON.stringify(exported);

    await clearAllData();
    expect(await getAllSessions()).toHaveLength(0);

    const parsed = parseImportJson(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const summary = await importAllData(parsed.payload, 'replace');
    expect(summary.sessions).toBe(1);
    expect(summary.streaks).toBe(1);
    expect(summary.badges).toBe(1);

    const after = await exportAllData();
    expect(after.sessions).toEqual(exported.sessions);
    expect(after.streaks).toEqual(exported.streaks);
    expect(after.badges).toEqual(exported.badges);
    expect(after.preferences).toEqual(exported.preferences);
  });

  it('rejects malformed JSON without corrupting existing records', async () => {
    const session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    await saveSession(session);
    const bad = parseImportJson('{not valid json');
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errorKey).toBe('errNotJson');

    const wrongApp = validateImportPayload({ app: 'other-app', schemaVersion: 2 });
    expect(wrongApp.ok).toBe(false);
    if (!wrongApp.ok) expect(wrongApp.errorKey).toBe('errWrongApp');

    const wrongVersion = validateImportPayload({
      app: 'nurmathurat-ceria',
      schemaVersion: 99,
      sessions: [],
      streaks: [],
      badges: []
    });
    expect(wrongVersion.ok).toBe(false);
    if (!wrongVersion.ok) expect(wrongVersion.errorKey).toBe('errVersion');

    const incomplete = validateImportPayload({
      app: 'nurmathurat-ceria',
      schemaVersion: 2,
      sessions: 'bad',
      streaks: [],
      badges: []
    });
    expect(incomplete.ok).toBe(false);
    if (!incomplete.ok) expect(incomplete.errorKey).toBe('errIncomplete');

    const badSession = validateImportPayload({
      app: 'nurmathurat-ceria',
      schemaVersion: 2,
      sessions: [{ id: 'x' }],
      streaks: [],
      badges: []
    });
    expect(badSession.ok).toBe(false);
    if (!badSession.ok) expect(badSession.errorKey).toBe('errSessions');

    const badStreak = validateImportPayload({
      app: 'nurmathurat-ceria',
      schemaVersion: 2,
      sessions: [],
      streaks: [{ dateKey: 'x' }],
      badges: []
    });
    expect(badStreak.ok).toBe(false);
    if (!badStreak.ok) expect(badStreak.errorKey).toBe('errStreaks');

    const badBadge = validateImportPayload({
      app: 'nurmathurat-ceria',
      schemaVersion: 2,
      sessions: [],
      streaks: [],
      badges: [{ badgeId: 1 }]
    });
    expect(badBadge.ok).toBe(false);
    if (!badBadge.ok) expect(badBadge.errorKey).toBe('errBadges');

    expect(await getSession('2026-12-30', 'subuh')).not.toBeNull();
  });

  it('writes nmc:v1:lang and nmc:v1:prefs on savePreferences', async () => {
    await savePreferences({ ...DEFAULT_PREFERENCES, translationLanguageMode: 'ar-en' });
    expect(localStorage.getItem('nmc:v1:lang')).toBe('ar-en');
    const stored = JSON.parse(localStorage.getItem('nmc:v1:prefs') ?? '{}');
    expect(stored.schemaVersion).toBe(2);
    expect(stored.translationLanguageMode).toBe('ar-en');
  });
});
