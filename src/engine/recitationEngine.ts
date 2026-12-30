import type {
  ItemProgress,
  PrayerSlot,
  ReadingMode,
  RecitationAction,
  RecitationItem,
  RecitationSession,
  SessionStats
} from '../types/mathurat';
import { getItemsForMode } from '../data/datasetLoader';

function nowIso(): string {
  return new Date().toISOString();
}

function ensureProgress(state: RecitationSession, item: RecitationItem): ItemProgress {
  const existing = state.items[item.id];
  if (existing) return existing;
  return { itemId: item.id, count: 0, targetCount: item.targetCount, completedAt: null };
}

function modeItems(state: RecitationSession): RecitationItem[] {
  return getItemsForMode(state.activeMode);
}

function allModeItemsComplete(state: RecitationSession): boolean {
  const items = modeItems(state);
  if (items.length === 0) return false;
  return items.every((item) => (state.items[item.id]?.count ?? 0) >= item.targetCount);
}

function findNextIncomplete(
  state: RecitationSession,
  items: RecitationItem[]
): string | null {
  const active = items.filter((item) => item.modes.includes(state.activeMode));
  if (active.length === 0) return null;
  const currentIndex = active.findIndex((item) => item.id === state.activeItemId);
  for (let offset = 1; offset <= active.length; offset += 1) {
    const candidate = active[(currentIndex + offset + active.length) % active.length];
    if ((state.items[candidate.id]?.count ?? 0) < candidate.targetCount) {
      return candidate.id;
    }
  }
  return null;
}

export function createEmptySession(
  dateKey: string,
  slot: PrayerSlot,
  mode: ReadingMode,
  now: string = nowIso()
): RecitationSession {
  const items = getItemsForMode(mode);
  const firstItemId = items[0]?.id ?? '';
  return {
    id: `${dateKey}:${slot}`,
    schemaVersion: 1,
    dateKey,
    slot,
    activeMode: mode,
    activeItemId: firstItemId,
    items: {},
    startedAt: now,
    updatedAt: now,
    completedAt: null
  };
}

export function reduceSession(
  state: RecitationSession,
  action: RecitationAction,
  items: RecitationItem[] = getItemsForMode(state.activeMode)
): RecitationSession {
  switch (action.type) {
    case 'TAP': {
      const item = items.find((entry) => entry.id === action.itemId);
      if (!item) return state;
      const debounceMs = action.debounceMs ?? 0;
      if (
        debounceMs > 0 &&
        typeof state.lastTapAtMs === 'number' &&
        action.timestamp - state.lastTapAtMs < debounceMs
      ) {
        return state;
      }
      const progress = ensureProgress(state, item);
      if (progress.count >= item.targetCount) {
        return state;
      }
      const nextCount = Math.min(progress.count + 1, item.targetCount);
      const completedAt =
        nextCount >= item.targetCount ? nowIso() : null;
      const nextState: RecitationSession = {
        ...state,
        lastTapAtMs: action.timestamp,
        items: {
          ...state.items,
          [item.id]: {
            itemId: item.id,
            count: nextCount,
            targetCount: item.targetCount,
            completedAt
          }
        },
        updatedAt: nowIso(),
        completedAt: null
      };
      if (allModeItemsComplete(nextState)) {
        nextState.completedAt = nowIso();
      }
      return nextState;
    }
    case 'UNDO': {
      const item = items.find((entry) => entry.id === action.itemId);
      if (!item) return state;
      const progress = state.items[item.id];
      if (!progress || progress.count <= 0) return state;
      return {
        ...state,
        items: {
          ...state.items,
          [item.id]: {
            ...progress,
            count: progress.count - 1,
            completedAt: null
          }
        },
        updatedAt: nowIso(),
        completedAt: allModeItemsComplete({
          ...state,
          items: {
            ...state.items,
            [item.id]: { ...progress, count: progress.count - 1, completedAt: null }
          }
        })
          ? state.completedAt
          : null
      };
    }
    case 'RESET_ITEM': {
      const item = items.find((entry) => entry.id === action.itemId);
      if (!item) return state;
      const nextItems = { ...state.items };
      delete nextItems[item.id];
      return {
        ...state,
        items: nextItems,
        updatedAt: nowIso(),
        completedAt: null
      };
    }
    case 'RESET_SESSION': {
      const fresh = createEmptySession(state.dateKey, state.slot, state.activeMode, state.startedAt);
      return { ...fresh, startedAt: state.startedAt, updatedAt: nowIso() };
    }
    case 'SET_MODE': {
      const modeItemsList = getItemsForMode(action.mode);
      const activeExists = modeItemsList.some((item) => item.id === state.activeItemId);
      return {
        ...state,
        activeMode: action.mode,
        activeItemId: activeExists ? state.activeItemId : action.firstItemId,
        updatedAt: nowIso(),
        completedAt: null
      };
    }
    case 'SET_ACTIVE_ITEM': {
      const inMode = getItemsForMode(state.activeMode).some((item) => item.id === action.itemId);
      if (!inMode) return state;
      return { ...state, activeItemId: action.itemId };
    }
    case 'NEXT_INCOMPLETE': {
      const nextId = findNextIncomplete(state, action.items);
      if (!nextId) return state;
      return { ...state, activeItemId: nextId };
    }
    default:
      return state;
  }
}

export function getItemCount(session: RecitationSession, itemId: string): number {
  return session.items[itemId]?.count ?? 0;
}

export function computeSessionStats(
  session: RecitationSession,
  items: RecitationItem[] = getItemsForMode(session.activeMode)
): SessionStats {
  const active = items.filter((item) => item.modes.includes(session.activeMode));
  const totalItems = active.length;
  const totalTapsTarget = active.reduce((sum, item) => sum + item.targetCount, 0);
  let completedItems = 0;
  let totalTapsDone = 0;
  for (const item of active) {
    const count = Math.min(session.items[item.id]?.count ?? 0, item.targetCount);
    totalTapsDone += count;
    if (count >= item.targetCount) completedItems += 1;
  }
  const percent =
    totalTapsTarget === 0 ? 0 : Math.round((totalTapsDone / totalTapsTarget) * 100);
  return {
    completedItems,
    totalItems,
    totalTapsDone,
    totalTapsTarget,
    percent
  };
}
