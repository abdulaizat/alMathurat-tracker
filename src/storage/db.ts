import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  BadgeRecord,
  DailyStreakRecord,
  RecitationSession,
  UserPreferences
} from '../types/mathurat';

export const DB_NAME = 'alMathuratTrackerDB';
export const DB_VERSION = 1;

export interface MetaRecord {
  key: string;
  value: unknown;
}

export interface TrackerDB extends DBSchema {
  sessions: {
    key: string;
    value: RecitationSession;
    indexes: { 'by-date': string; 'by-updated': string };
  };
  streaks: {
    key: string;
    value: DailyStreakRecord;
  };
  badges: {
    key: string;
    value: BadgeRecord;
  };
  meta: {
    key: string;
    value: MetaRecord;
  };
}

let dbPromise: Promise<IDBPDatabase<TrackerDB> | null> | null = null;

export function openTrackerDB(): Promise<IDBPDatabase<TrackerDB> | null> {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }
  dbPromise = openDB<TrackerDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('sessions')) {
        const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
        sessions.createIndex('by-date', 'dateKey');
        sessions.createIndex('by-updated', 'updatedAt');
      }
      if (!db.objectStoreNames.contains('streaks')) {
        db.createObjectStore('streaks', { keyPath: 'dateKey' });
      }
      if (!db.objectStoreNames.contains('badges')) {
        db.createObjectStore('badges', { keyPath: 'badgeId' });
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    }
  }).catch(() => null);
  return dbPromise;
}

export async function resetDBConnection(): Promise<void> {
  const db = await dbPromise;
  if (db) db.close();
  dbPromise = null;
}

export interface StorageAdapter {
  getSession(id: string): Promise<RecitationSession | null>;
  getAllSessions(): Promise<RecitationSession[]>;
  putSession(session: RecitationSession): Promise<void>;
  deleteSession(id: string): Promise<void>;
  getStreak(dateKey: string): Promise<DailyStreakRecord | null>;
  getAllStreaks(): Promise<DailyStreakRecord[]>;
  putStreak(record: DailyStreakRecord): Promise<void>;
  getAllBadges(): Promise<BadgeRecord[]>;
  putBadge(badge: BadgeRecord): Promise<void>;
  putMeta(key: string, value: unknown): Promise<void>;
  getMeta(key: string): Promise<unknown>;
  clearAll(): Promise<void>;
}

/** IndexedDB adapter. Falls back to memory when IDB is unavailable. */
export function createIDBAdapter(): StorageAdapter {
  return {
    async getSession(id) {
      const db = await openTrackerDB();
      if (!db) return null;
      return (await db.get('sessions', id)) ?? null;
    },
    async getAllSessions() {
      const db = await openTrackerDB();
      if (!db) return [];
      return db.getAll('sessions');
    },
    async putSession(session) {
      const db = await openTrackerDB();
      if (db) await db.put('sessions', session);
    },
    async deleteSession(id) {
      const db = await openTrackerDB();
      if (db) await db.delete('sessions', id);
    },
    async getStreak(dateKey) {
      const db = await openTrackerDB();
      if (!db) return null;
      return (await db.get('streaks', dateKey)) ?? null;
    },
    async getAllStreaks() {
      const db = await openTrackerDB();
      if (!db) return [];
      return db.getAll('streaks');
    },
    async putStreak(record) {
      const db = await openTrackerDB();
      if (db) await db.put('streaks', record);
    },
    async getAllBadges() {
      const db = await openTrackerDB();
      if (!db) return [];
      return db.getAll('badges');
    },
    async putBadge(badge) {
      const db = await openTrackerDB();
      if (db) await db.put('badges', badge);
    },
    async putMeta(key, value) {
      const db = await openTrackerDB();
      if (db) await db.put('meta', { key, value });
    },
    async getMeta(key) {
      const db = await openTrackerDB();
      if (!db) return undefined;
      const record = await db.get('meta', key);
      return record?.value;
    },
    async clearAll() {
      const db = await openTrackerDB();
      if (!db) return;
      await Promise.all([
        db.clear('sessions'),
        db.clear('streaks'),
        db.clear('badges'),
        db.clear('meta')
      ]);
    }
  };
}

/** In-memory adapter used as graceful fallback and in tests. */
export function createMemoryAdapter(): StorageAdapter {
  const sessions = new Map<string, RecitationSession>();
  const streaks = new Map<string, DailyStreakRecord>();
  const badges = new Map<string, BadgeRecord>();
  const meta = new Map<string, unknown>();
  return {
    async getSession(id) {
      return sessions.get(id) ?? null;
    },
    async getAllSessions() {
      return [...sessions.values()];
    },
    async putSession(session) {
      sessions.set(session.id, session);
    },
    async deleteSession(id) {
      sessions.delete(id);
    },
    async getStreak(dateKey) {
      return streaks.get(dateKey) ?? null;
    },
    async getAllStreaks() {
      return [...streaks.values()];
    },
    async putStreak(record) {
      streaks.set(record.dateKey, record);
    },
    async getAllBadges() {
      return [...badges.values()];
    },
    async putBadge(badge) {
      badges.set(badge.badgeId, badge);
    },
    async putMeta(key, value) {
      meta.set(key, value);
    },
    async getMeta(key) {
      return meta.get(key);
    },
    async clearAll() {
      sessions.clear();
      streaks.clear();
      badges.clear();
      meta.clear();
    }
  };
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  schemaVersion: 2,
  defaultMode: 'sughra',
  translationLanguageMode: 'ar-ms',
  showRumi: true,
  arabicFontScale: 'md',
  autoAdvance: true,
  soundEnabled: true,
  hapticsEnabled: true,
  wakeLockEnabled: true,
  tapDebounceMs: 80,
  dayBoundaryMode: 'fajr_0430',
  themeMode: 'light',
  translationPosition: 'below'
};
