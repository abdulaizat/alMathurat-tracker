import type {
  BadgeRecord,
  DailyStreakRecord,
  RecitationSession,
  UserPreferences
} from '../types/mathurat';
import { DEFAULT_PREFERENCES, createIDBAdapter, type StorageAdapter } from './db';
import { migratePreferencesV1ToV2 } from './migration';

const PREFS_KEY = 'nmc:v1:prefs';
const LAST_SLOT_KEY = 'nmc:v1:lastSlot';
const LANG_KEY = 'nmc:v1:lang';

let adapter: StorageAdapter = createIDBAdapter();
let usingFallback = false;

export function getStorageAdapter(): StorageAdapter {
  return adapter;
}

export function setStorageAdapter(next: StorageAdapter): void {
  adapter = next;
}

export function isUsingFallbackStorage(): boolean {
  return usingFallback;
}

function readLocal(key: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    /* ignore quota/private-mode errors */
  }
}

function safeIDB<T>(promise: Promise<T>): Promise<T> {
  return promise.catch(() => {
    usingFallback = true;
    return null as T;
  });
}

export async function getSession(
  dateKey: string,
  slot: 'subuh' | 'asar'
): Promise<RecitationSession | null> {
  const id = `${dateKey}:${slot}`;
  const result = await safeIDB(adapter.getSession(id));
  if (result) return result;
  if (usingFallback) return null;
  return null;
}

export async function saveSession(session: RecitationSession): Promise<void> {
  await safeIDB(adapter.putSession(session));
}

export async function getAllSessions(): Promise<RecitationSession[]> {
  const result = await safeIDB(adapter.getAllSessions());
  return result ?? [];
}

export async function getStreakRange(
  startDateKey: string,
  endDateKey: string
): Promise<DailyStreakRecord[]> {
  const all = await safeIDB(adapter.getAllStreaks());
  if (!all) return [];
  return all
    .filter((record) => record.dateKey >= startDateKey && record.dateKey <= endDateKey)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

export async function getAllStreaks(): Promise<DailyStreakRecord[]> {
  const all = await safeIDB(adapter.getAllStreaks());
  return (all ?? []).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

export async function getDailyStreak(dateKey: string): Promise<DailyStreakRecord | null> {
  return safeIDB(adapter.getStreak(dateKey));
}

export async function saveDailyStreak(record: DailyStreakRecord): Promise<void> {
  await safeIDB(adapter.putStreak(record));
}

export async function getAllBadges(): Promise<BadgeRecord[]> {
  const all = await safeIDB(adapter.getAllBadges());
  return all ?? [];
}

export async function saveBadge(badge: BadgeRecord): Promise<void> {
  await safeIDB(adapter.putBadge(badge));
}

export function getPreferences(): UserPreferences {
  const raw = readLocal(PREFS_KEY);
  if (!raw) return { ...DEFAULT_PREFERENCES };
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed.schemaVersion === 1) {
      const migrated = migratePreferencesV1ToV2(
        parsed as unknown as Parameters<typeof migratePreferencesV1ToV2>[0]
      );
      writeLocal(PREFS_KEY, JSON.stringify(migrated));
      writeLocal(LANG_KEY, migrated.translationLanguageMode);
      return migrated;
    }
    return {
      ...DEFAULT_PREFERENCES,
      ...(parsed as Partial<UserPreferences>),
      schemaVersion: 2,
      translationLanguageMode:
        parsed.translationLanguageMode === 'ar-en' ? 'ar-en' : 'ar-ms',
      themeMode: parsed.themeMode === 'dark' ? 'dark' : 'light',
      translationPosition: parsed.translationPosition === 'inline' ? 'inline' : 'below'
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function getLanguageMode(): 'ar-ms' | 'ar-en' {
  const raw = readLocal(LANG_KEY);
  if (raw === 'ar-en' || raw === 'ar-ms') return raw;
  return getPreferences().translationLanguageMode;
}

export async function savePreferences(prefs: UserPreferences): Promise<void> {
  writeLocal(PREFS_KEY, JSON.stringify(prefs));
  writeLocal(LANG_KEY, prefs.translationLanguageMode);
  await safeIDB(adapter.putMeta('preferences', prefs));
}

export function getLastSlot(): 'subuh' | 'asar' | null {
  const raw = readLocal(LAST_SLOT_KEY);
  return raw === 'subuh' || raw === 'asar' ? raw : null;
}

export function saveLastSlot(slot: 'subuh' | 'asar'): void {
  writeLocal(LAST_SLOT_KEY, slot);
}

/** Prune granular sessions older than 365 days while keeping streaks and badges. */
export async function pruneOldSessions(todayKey: string): Promise<number> {
  const sessions = await getAllSessions();
  const cutoff = new Date(todayKey);
  cutoff.setDate(cutoff.getDate() - 365);
  const cutoffKey = cutoff.toISOString().slice(0, 10);
  const stale = sessions.filter((session) => session.dateKey < cutoffKey);
  if (stale.length === 0) return 0;
  for (const session of stale) {
    await safeIDB(adapter.deleteSession(session.id));
  }
  return stale.length;
}

export async function clearAllData(): Promise<void> {
  await safeIDB(adapter.clearAll());
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(PREFS_KEY);
      localStorage.removeItem(LAST_SLOT_KEY);
      localStorage.removeItem(LANG_KEY);
    }
  } catch {
    /* ignore */
  }
}

export function getStorageEngineLabel(): string {
  return usingFallback ? 'localStorage-fallback' : 'IndexedDB';
}
