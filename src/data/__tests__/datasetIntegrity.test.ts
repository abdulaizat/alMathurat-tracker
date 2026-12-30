import { describe, expect, it } from 'vitest';
import {
  ALL_ITEMS,
  BADGES,
  getDefaultSlot,
  getItemsForMode,
  resolveItemContent,
  resolveSlotText
} from '../datasetLoader';

describe('dataset integrity (PoC-2)', () => {
  it('has 41 canonical items in order 0..40', () => {
    expect(ALL_ITEMS).toHaveLength(41);
    expect(ALL_ITEMS.map((item) => item.order)).toEqual(
      Array.from({ length: 41 }, (_, index) => index)
    );
    const ids = new Set(ALL_ITEMS.map((item) => item.id));
    expect(ids.size).toBe(41);
  });

  it('has 25 Sughra items and 41 Kubra items', () => {
    expect(getItemsForMode('sughra')).toHaveLength(25);
    expect(getItemsForMode('kubra')).toHaveLength(41);
  });

  it('every item has valid required fields and bilingual content', () => {
    for (const item of ALL_ITEMS) {
      expect(item.id).toMatch(/^alm-\d{2}-/);
      expect(item.targetCount).toBeGreaterThan(0);
      expect(item.modes.length).toBeGreaterThan(0);
      expect(item.titleMalay.length).toBeGreaterThan(0);
      expect(item.titleEnglish.length).toBeGreaterThan(0);
      expect(item.content.arabicUthmani.length).toBeGreaterThan(0);
      expect(item.content.rumi.length).toBeGreaterThan(0);
      expect(item.content.malayChildFriendly.length).toBeGreaterThan(0);
      expect(item.content.englishChildFriendly.length).toBeGreaterThan(0);
      expect(item.virtueTipMalay?.length ?? 0).toBeGreaterThan(0);
      expect(item.virtueTipEnglish?.length ?? 0).toBeGreaterThan(0);
      if (item.hasSlotVariant) {
        expect(item.asarContent).toBeDefined();
        expect(item.asarContent?.arabicUthmani).not.toBe(item.content.arabicUthmani);
      }
    }
  });

  it('slot resolver switches Pagi/Petang phrasing in Arabic, Rumi, BM and EN', () => {
    const variant = ALL_ITEMS.find((item) => item.id === 'alm-18-pujian-mulk');
    expect(variant).toBeDefined();
    if (!variant) return;
    const subuh = resolveSlotText(variant, 'subuh');
    const asar = resolveSlotText(variant, 'asar');
    expect(subuh.arabicUthmani).toContain('أَصْبَحْنَا');
    expect(asar.arabicUthmani).toContain('أَمْسَيْنَا');
    expect(subuh.rumi).toContain('Asbahna');
    expect(asar.rumi).toContain('Amssaina');
    expect(subuh.malayChildFriendly).toContain('Pagi');
    expect(asar.malayChildFriendly).toContain('Petang');
    expect(subuh.englishChildFriendly).toContain('Morning');
    expect(asar.englishChildFriendly).toContain('Evening');

    const rabitah = ALL_ITEMS.find((item) => item.id === 'alm-40-doa-rabitah');
    expect(rabitah).toBeDefined();
    if (rabitah) {
      expect(resolveSlotText(rabitah, 'subuh').rumi).toContain('naharika');
      expect(resolveSlotText(rabitah, 'asar').rumi).toContain('lailika');
    }
  });

  it('resolves ar-ms and ar-en bilingual views', () => {
    const item = getItemsForMode('sughra')[1];
    const ms = resolveItemContent(item, 'subuh', 'ar-ms');
    const en = resolveItemContent(item, 'subuh', 'ar-en');
    expect(ms.title).toBe(item.titleMalay);
    expect(en.title).toBe(item.titleEnglish);
    expect(ms.translationLang).toBe('ms');
    expect(en.translationLang).toBe('en');
    expect(ms.translation).toBe(item.content.malayChildFriendly);
    expect(en.translation).toBe(item.content.englishChildFriendly);
    expect(ms.virtueTip).toBe(item.virtueTipMalay);
    expect(en.virtueTip).toBe(item.virtueTipEnglish);
    expect(ms.arabicUthmani).toBe(en.arabicUthmani);
    expect(ms.rumi).toBe(en.rumi);
  });

  it('defaults slot by local wall clock', () => {
    expect(getDefaultSlot(4, 30)).toBe('subuh');
    expect(getDefaultSlot(14, 59)).toBe('subuh');
    expect(getDefaultSlot(15, 0)).toBe('asar');
    expect(getDefaultSlot(4, 29)).toBe('asar');
  });

  it('badges are bilingual and complete', () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(5);
    for (const badge of BADGES) {
      expect(badge.badgeId.length).toBeGreaterThan(0);
      expect(badge.nameMalay.length).toBeGreaterThan(0);
      expect(badge.nameEnglish.length).toBeGreaterThan(0);
      expect(badge.descriptionMalay.length).toBeGreaterThan(0);
      expect(badge.descriptionEnglish.length).toBeGreaterThan(0);
      expect(badge.icon.length).toBeGreaterThan(0);
    }
  });
});
