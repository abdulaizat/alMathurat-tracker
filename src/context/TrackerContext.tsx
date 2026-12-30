import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react';
import type {
  BadgeRecord,
  DailyStreakRecord,
  PrayerSlot,
  ReadingMode,
  RecitationItem,
  RecitationSession,
  UserPreferences
} from '../types/mathurat';
import { getDefaultSlot, getItemsForMode } from '../data/datasetLoader';
import {
  computeSessionStats,
  createEmptySession,
  reduceSession
} from '../engine/recitationEngine';
import {
  computeStreaks,
  evaluateBadges,
  getDateKey,
  upsertStreakCompletion,
  type StreakSummary
} from '../engine/streakEngine';
import {
  getAllBadges,
  getAllSessions,
  getAllStreaks,
  getLastSlot,
  getPreferences,
  getSession,
  pruneOldSessions,
  saveBadge,
  saveDailyStreak,
  saveLastSlot,
  savePreferences,
  saveSession
} from '../storage/repository';
import { soundFx } from '../services/soundFx';
import { syncDocumentLang } from '../i18n/i18n';
import { wakeLock } from '../services/wakeLock';

interface TrackerContextValue {
  ready: boolean;
  session: RecitationSession | null;
  activeItems: RecitationItem[];
  activeItem: RecitationItem | null;
  stats: ReturnType<typeof computeSessionStats>;
  slot: PrayerSlot;
  mode: ReadingMode;
  dateKey: string;
  preferences: UserPreferences;
  streaks: DailyStreakRecord[];
  streakSummary: StreakSummary;
  badges: BadgeRecord[];
  todayRecord: DailyStreakRecord | undefined;
  lastUnlockedBadgeIds: string[];
  celebration: { open: boolean; mode: ReadingMode; slot: PrayerSlot; newBadges: string[] };
  setSlot: (slot: PrayerSlot) => void;
  setMode: (mode: ReadingMode) => void;
  setActiveItem: (itemId: string) => void;
  nextItem: () => void;
  prevItem: () => void;
  tap: () => void;
  undo: () => void;
  resetItem: () => void;
  resetSession: () => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  closeCelebration: () => void;
  refreshHistory: () => Promise<void>;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

export function TrackerProvider({ children }: { children: ReactNode }): ReactNode {
  const [ready, setReady] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>(() => getPreferences());
  const [slot, setSlotState] = useState<PrayerSlot>(() => {
    const last = getLastSlot();
    return last ?? getDefaultSlot(new Date().getHours(), new Date().getMinutes());
  });
  const [mode, setModeState] = useState<ReadingMode>(() => getPreferences().defaultMode);
  const [dateKey, setDateKey] = useState<string>(() =>
    getDateKey(new Date(), getPreferences().dayBoundaryMode)
  );
  const [session, setSession] = useState<RecitationSession | null>(null);
  const [streaks, setStreaks] = useState<DailyStreakRecord[]>([]);
  const [badges, setBadges] = useState<BadgeRecord[]>([]);
  const [lastUnlockedBadgeIds, setLastUnlockedBadgeIds] = useState<string[]>([]);
  const [celebration, setCelebration] = useState({
    open: false,
    mode: 'sughra' as ReadingMode,
    slot: 'subuh' as PrayerSlot,
    newBadges: [] as string[]
  });
  const sessionRef = useRef<RecitationSession | null>(null);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyPreferencesToDocument = useCallback((prefs: UserPreferences, slotValue: PrayerSlot) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-slot', slotValue);
      document.documentElement.setAttribute('data-arabic-scale', prefs.arabicFontScale);
      document.documentElement.setAttribute('data-theme', prefs.themeMode === 'dark' ? 'dark' : 'light');
      syncDocumentLang(prefs.translationLanguageMode);
      const themeColor = slotValue === 'subuh' ? '#0F8B6D' : '#D96B27';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', themeColor);
    }
  }, []);

  useEffect(() => {
    applyPreferencesToDocument(preferences, slot);
  }, [applyPreferencesToDocument, preferences, slot]);

  // Wake lock lifecycle
  useEffect(() => {
    if (!ready) return;
    if (preferences.wakeLockEnabled) {
      void wakeLock.acquire();
    } else {
      void wakeLock.release();
    }
    return () => {
      void wakeLock.release();
    };
  }, [ready, preferences.wakeLockEnabled]);

  const refreshHistory = useCallback(async () => {
    const [allStreaks, allBadges] = await Promise.all([getAllStreaks(), getAllBadges()]);
    setStreaks(allStreaks);
    setBadges(allBadges);
  }, []);

  // Initial load
  useEffect(() => {
    let cancelled = false;
    async function init() {
      const prefs = getPreferences();
      const dayKey = getDateKey(new Date(), prefs.dayBoundaryMode);
      setDateKey(dayKey);
      const loaded = await getSession(dayKey, slot);
      const initial =
        loaded ?? createEmptySession(dayKey, slot, prefs.defaultMode);
      if (cancelled) return;
      sessionRef.current = initial;
      setSession(initial);
      setModeState(initial.activeMode);
      await pruneOldSessions(dayKey);
      await refreshHistory();
      if (!cancelled) setReady(true);
    }
    void init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Day rollover check every minute
  useEffect(() => {
    const timer = setInterval(() => {
      const nextKey = getDateKey(new Date(), preferences.dayBoundaryMode);
      if (nextKey !== dateKey) {
        setDateKey(nextKey);
        void (async () => {
          const loaded = await getSession(nextKey, slot);
          const nextSession = loaded ?? createEmptySession(nextKey, slot, mode);
          sessionRef.current = nextSession;
          setSession(nextSession);
        })();
      }
    }, 60_000);
    return () => clearInterval(timer);
  }, [dateKey, mode, preferences.dayBoundaryMode, slot]);

  const persist = useCallback(async (next: RecitationSession) => {
    await saveSession(next);
  }, []);

  const handleSessionUpdate = useCallback(
    (next: RecitationSession) => {
      sessionRef.current = next;
      setSession(next);
      void persist(next);
    },
    [persist]
  );

  const switchSlot = useCallback(
    async (nextSlot: PrayerSlot) => {
      if (nextSlot === slot) return;
      setSlotState(nextSlot);
      saveLastSlot(nextSlot);
      applyPreferencesToDocument(preferences, nextSlot);
      const loaded = await getSession(dateKey, nextSlot);
      const nextSession = loaded ?? createEmptySession(dateKey, nextSlot, mode);
      sessionRef.current = nextSession;
      setSession(nextSession);
      setModeState(nextSession.activeMode);
    },
    [applyPreferencesToDocument, dateKey, mode, preferences, slot]
  );

  const switchMode = useCallback(
    (nextMode: ReadingMode) => {
      const current = sessionRef.current;
      if (!current || current.activeMode === nextMode) return;
      const items = getItemsForMode(nextMode);
      const next = reduceSession(
        current,
        { type: 'SET_MODE', mode: nextMode, firstItemId: items[0]?.id ?? '' },
        items
      );
      handleSessionUpdate(next);
      setModeState(nextMode);
    },
    [handleSessionUpdate]
  );

  const setActiveItem = useCallback(
    (itemId: string) => {
      const current = sessionRef.current;
      if (!current) return;
      handleSessionUpdate(reduceSession(current, { type: 'SET_ACTIVE_ITEM', itemId }));
    },
    [handleSessionUpdate]
  );

  const moveBy = useCallback(
    (delta: number) => {
      const current = sessionRef.current;
      if (!current) return;
      const items = getItemsForMode(current.activeMode);
      const index = items.findIndex((item) => item.id === current.activeItemId);
      if (index < 0) return;
      const nextIndex = (index + delta + items.length) % items.length;
      handleSessionUpdate(
        reduceSession(current, { type: 'SET_ACTIVE_ITEM', itemId: items[nextIndex].id }, items)
      );
    },
    [handleSessionUpdate]
  );

  const recordCompletion = useCallback(
    async (completed: RecitationSession, addedTapCount: number) => {
      const existingStreaks = await getAllStreaks();
      const existingToday = existingStreaks.find((record) => record.dateKey === completed.dateKey);
      const wasAlreadyComplete = existingToday
        ? completed.slot === 'subuh'
          ? existingToday.subuhCompleted
          : existingToday.asarCompleted
        : false;
      if (!wasAlreadyComplete) {
        const updatedRecord = upsertStreakCompletion(
          existingToday,
          completed.dateKey,
          completed.slot,
          completed.activeMode,
          addedTapCount
        );
        await saveDailyStreak(updatedRecord);
      }
      const [freshStreaks, sessions, existingBadges] = await Promise.all([
        getAllStreaks(),
        getAllSessions(),
        getAllBadges()
      ]);
      const todayKey = getDateKey(new Date(), preferences.dayBoundaryMode);
      const newBadges = evaluateBadges(freshStreaks, sessions, existingBadges, todayKey);
      for (const badge of newBadges) {
        await saveBadge(badge);
      }
      const allBadges = await getAllBadges();
      setStreaks(freshStreaks);
      setBadges(allBadges);
      const newIds = newBadges.map((badge) => badge.badgeId);
      setLastUnlockedBadgeIds(newIds);
      setCelebration({
        open: true,
        mode: completed.activeMode,
        slot: completed.slot,
        newBadges: newIds
      });
      if (preferences.soundEnabled) soundFx.playSessionDone();
    },
    [preferences.dayBoundaryMode, preferences.soundEnabled]
  );

  const tap = useCallback(() => {
    const current = sessionRef.current;
    if (!current) return;
    const item = getItemsForMode(current.activeMode).find(
      (entry) => entry.id === current.activeItemId
    );
    if (!item) return;
    const previousCount = current.items[item.id]?.count ?? 0;
    const next = reduceSession(
      current,
      {
        type: 'TAP',
        itemId: item.id,
        timestamp: Date.now(),
        debounceMs: preferences.tapDebounceMs
      },
      getItemsForMode(current.activeMode)
    );
    if (next === current) return;
    const newCount = next.items[item.id]?.count ?? 0;
    if (newCount === previousCount) return;
    handleSessionUpdate(next);

    if (preferences.soundEnabled) {
      if (newCount >= item.targetCount) {
        soundFx.playItemDone();
      } else {
        soundFx.playTap(newCount, item.targetCount);
      }
    }
    if (preferences.hapticsEnabled) {
      soundFx.vibrate(newCount >= item.targetCount ? 45 : 15);
    }

    if (newCount >= item.targetCount) {
      if (next.completedAt) {
        void recordCompletion(next, newCount);
      } else if (preferences.autoAdvance) {
        if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
        autoAdvanceTimer.current = setTimeout(() => {
          const latest = sessionRef.current;
          if (!latest || latest.completedAt) return;
          const items = getItemsForMode(latest.activeMode);
          const advanced = reduceSession(latest, { type: 'NEXT_INCOMPLETE', items }, items);
          if (advanced !== latest) handleSessionUpdate(advanced);
        }, 650);
      }
    }
  }, [handleSessionUpdate, preferences, recordCompletion]);

  const undo = useCallback(() => {
    const current = sessionRef.current;
    if (!current) return;
    const items = getItemsForMode(current.activeMode);
    const next = reduceSession(current, { type: 'UNDO', itemId: current.activeItemId }, items);
    if (next !== current) handleSessionUpdate(next);
  }, [handleSessionUpdate]);

  const resetItem = useCallback(() => {
    const current = sessionRef.current;
    if (!current) return;
    const items = getItemsForMode(current.activeMode);
    const next = reduceSession(current, { type: 'RESET_ITEM', itemId: current.activeItemId }, items);
    if (next !== current) handleSessionUpdate(next);
  }, [handleSessionUpdate]);

  const resetSession = useCallback(() => {
    const current = sessionRef.current;
    if (!current) return;
    const items = getItemsForMode(current.activeMode);
    const next = reduceSession(current, { type: 'RESET_SESSION' }, items);
    handleSessionUpdate(next);
  }, [handleSessionUpdate]);

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => {
        const next: UserPreferences = { ...prev, ...patch, schemaVersion: 2 };
        void savePreferences(next);
        applyPreferencesToDocument(next, slot);
        if (patch.defaultMode && !sessionRef.current) {
          setModeState(patch.defaultMode);
        }
        return next;
      });
    },
    [applyPreferencesToDocument, slot]
  );

  const closeCelebration = useCallback(() => {
    setCelebration((prev) => ({ ...prev, open: false }));
  }, []);

  const activeItems = useMemo(() => getItemsForMode(mode), [mode]);
  const activeItem = useMemo(
    () => activeItems.find((item) => item.id === session?.activeItemId) ?? activeItems[0] ?? null,
    [activeItems, session?.activeItemId]
  );
  const stats = useMemo(
    () =>
      session
        ? computeSessionStats(session, activeItems)
        : { completedItems: 0, totalItems: activeItems.length, totalTapsDone: 0, totalTapsTarget: 0, percent: 0 },
    [activeItems, session]
  );
  const streakSummary = useMemo(
    () => computeStreaks(streaks, dateKey),
    [streaks, dateKey]
  );
  const todayRecord = useMemo(
    () => streaks.find((record) => record.dateKey === dateKey),
    [streaks, dateKey]
  );

  // Cleanup auto-advance timer
  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    };
  }, []);

  const value: TrackerContextValue = {
    ready,
    session,
    activeItems,
    activeItem,
    stats,
    slot,
    mode,
    dateKey,
    preferences,
    streaks,
    streakSummary,
    badges,
    todayRecord,
    lastUnlockedBadgeIds,
    celebration,
    setSlot: (nextSlot) => void switchSlot(nextSlot),
    setMode: switchMode,
    setActiveItem,
    nextItem: () => moveBy(1),
    prevItem: () => moveBy(-1),
    tap,
    undo,
    resetItem,
    resetSession,
    updatePreferences,
    closeCelebration,
    refreshHistory
  };

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerContextValue {
  const context = useContext(TrackerContext);
  if (!context) throw new Error('useTracker must be used inside TrackerProvider');
  return context;
}
