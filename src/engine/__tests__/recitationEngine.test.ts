import { describe, expect, it } from 'vitest';
import {
  computeSessionStats,
  createEmptySession,
  reduceSession
} from '../recitationEngine';
import { ALL_ITEMS, getItemsForMode } from '../../data/datasetLoader';

const items = getItemsForMode('sughra');

describe('recitationEngine (PoC-1)', () => {
  it('creates an empty session with first item active', () => {
    const session = createEmptySession('2026-12-30', 'subuh', 'sughra', '2026-12-30T00:00:00.000Z');
    expect(session.id).toBe('2026-12-30:subuh');
    expect(session.activeMode).toBe('sughra');
    expect(session.activeItemId).toBe(items[0].id);
    expect(session.items).toEqual({});
    expect(session.completedAt).toBeNull();
  });

  it('increments, clamps at target, and cannot exceed target', () => {
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    const item = getItemsForMode('sughra').find((entry) => entry.id === 'alm-18-pujian-mulk')!;
    for (let i = 0; i < 10; i += 1) {
      session = reduceSession(session, { type: 'TAP', itemId: item.id, timestamp: i * 100 }, items);
    }
    expect(session.items[item.id].count).toBe(item.targetCount);
    expect(session.items[item.id].completedAt).not.toBeNull();
  });

  it('respects debounce guard', () => {
    const item = items[1];
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    session = reduceSession(
      session,
      { type: 'TAP', itemId: item.id, timestamp: 1000, debounceMs: 80 },
      items
    );
    session = reduceSession(
      session,
      { type: 'TAP', itemId: item.id, timestamp: 1030, debounceMs: 80 },
      items
    );
    expect(session.items[item.id].count).toBe(1);
    session = reduceSession(
      session,
      { type: 'TAP', itemId: item.id, timestamp: 1100, debounceMs: 80 },
      items
    );
    expect(session.items[item.id].count).toBe(1);
  });

  it('supports rapid 100x tap sequence without exceeding 100', () => {
    const item = getItemsForMode('kubra').find((entry) => entry.id === 'alm-34-tasbih-100')!;
    const kubraItems = getItemsForMode('kubra');
    let session = createEmptySession('2026-12-30', 'subuh', 'kubra');
    for (let i = 0; i < 120; i += 1) {
      session = reduceSession(
        session,
        { type: 'TAP', itemId: item.id, timestamp: i * 200 },
        kubraItems
      );
    }
    expect(session.items[item.id].count).toBe(100);
  });

  it('undoes from completed item and clamps at zero', () => {
    const item = items[1];
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    session = reduceSession(session, { type: 'TAP', itemId: item.id, timestamp: 1 }, items);
    expect(session.items[item.id].count).toBe(1);
    session = reduceSession(session, { type: 'UNDO', itemId: item.id }, items);
    expect(session.items[item.id].count).toBe(0);
    expect(session.items[item.id].completedAt).toBeNull();
    const before = session;
    session = reduceSession(session, { type: 'UNDO', itemId: item.id }, items);
    expect(session).toBe(before);
  });

  it('resets one item and resets whole session', () => {
    const item = items[1];
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    session = reduceSession(session, { type: 'TAP', itemId: item.id, timestamp: 1 }, items);
    session = reduceSession(session, { type: 'RESET_ITEM', itemId: item.id }, items);
    expect(session.items[item.id]).toBeUndefined();
    session = reduceSession(session, { type: 'TAP', itemId: item.id, timestamp: 2 }, items);
    session = reduceSession(session, { type: 'RESET_SESSION' }, items);
    expect(session.items).toEqual({});
    expect(session.activeItemId).toBe(items[0].id);
  });

  it('preserves shared item counts across sughra -> kubra -> sughra', () => {
    const shared = items.find((entry) => entry.id === 'alm-18-pujian-mulk')!;
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    session = reduceSession(session, { type: 'TAP', itemId: shared.id, timestamp: 1 }, items);
    session = reduceSession(session, { type: 'TAP', itemId: shared.id, timestamp: 200 }, items);
    session = reduceSession(session, { type: 'SET_ACTIVE_ITEM', itemId: shared.id }, items);
    expect(session.items[shared.id].count).toBe(2);

    const kubra = getItemsForMode('kubra');
    session = reduceSession(
      session,
      { type: 'SET_MODE', mode: 'kubra', firstItemId: kubra[0].id },
      kubra
    );
    expect(session.activeMode).toBe('kubra');
    expect(session.items[shared.id].count).toBe(2);
    expect(session.activeItemId).toBe(shared.id);

    const extra = kubra.find((entry) => entry.id === 'alm-05-taha')!;
    session = reduceSession(session, { type: 'TAP', itemId: extra.id, timestamp: 300 }, kubra);
    expect(session.items[extra.id].count).toBe(1);

    session = reduceSession(
      session,
      { type: 'SET_MODE', mode: 'sughra', firstItemId: items[0].id },
      items
    );
    expect(session.activeMode).toBe('sughra');
    expect(session.items[shared.id].count).toBe(2);
    expect(session.activeItemId).toBe(shared.id);
    // Kubra-only progress is kept for later switching back.
    expect(session.items[extra.id].count).toBe(1);
  });

  it('keeps subuh and asar sessions isolated', () => {
    const item = items[1];
    let subuh = createEmptySession('2026-12-30', 'subuh', 'sughra');
    let asar = createEmptySession('2026-12-30', 'asar', 'sughra');
    subuh = reduceSession(subuh, { type: 'TAP', itemId: item.id, timestamp: 1 }, items);
    expect(asar.items[item.id]).toBeUndefined();
    asar = reduceSession(asar, { type: 'TAP', itemId: item.id, timestamp: 1 }, items);
    expect(subuh.items[item.id].count).toBe(1);
    expect(asar.items[item.id].count).toBe(1);
    expect(subuh.id).not.toBe(asar.id);
  });

  it('marks session complete only when all active-mode items complete', () => {
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    for (const item of items) {
      for (let i = 0; i < item.targetCount; i += 1) {
        session = reduceSession(session, { type: 'TAP', itemId: item.id, timestamp: i }, items);
      }
    }
    expect(session.completedAt).not.toBeNull();
    const stats = computeSessionStats(session, items);
    expect(stats.completedItems).toBe(25);
    expect(stats.totalItems).toBe(25);
    expect(stats.percent).toBe(100);
  });

  it('navigates to next incomplete item and wraps', () => {
    const first = items[0];
    const second = items[1];
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    session = reduceSession(session, { type: 'TAP', itemId: first.id, timestamp: 1 }, items);
    expect(session.items[first.id].count).toBe(first.targetCount);
    session = reduceSession(session, { type: 'NEXT_INCOMPLETE', items }, items);
    expect(session.activeItemId).toBe(second.id);
    session = reduceSession(session, { type: 'SET_ACTIVE_ITEM', itemId: 'not-real' }, items);
    expect(session.activeItemId).toBe(second.id);
  });

  it('computes partial stats correctly', () => {
    const big = ALL_ITEMS.find((entry) => entry.id === 'alm-34-tasbih-100')!;
    const kubra = getItemsForMode('kubra');
    let session = createEmptySession('2026-12-30', 'subuh', 'kubra');
    for (let i = 0; i < 47; i += 1) {
      session = reduceSession(session, { type: 'TAP', itemId: big.id, timestamp: i }, kubra);
    }
    const stats = computeSessionStats(session, kubra);
    expect(session.items[big.id].count).toBe(47);
    expect(stats.totalTapsDone).toBe(47);
    expect(stats.completedItems).toBe(0);
    expect(stats.totalItems).toBe(41);
    expect(stats.percent).toBeGreaterThan(0);
  });
});
