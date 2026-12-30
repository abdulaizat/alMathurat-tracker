import data from './alMathurat.v1.json';
import badgeData from './badges.v1.json';
import type {
  BadgeDefinition,
  PrayerSlot,
  ReadingMode,
  RecitationItem,
  ResolvedItemView,
  SlotLocalizedText,
  TranslationLanguageMode
} from '../types/mathurat';
import { getUiLocale } from '../i18n/i18n';

export const ALL_ITEMS: RecitationItem[] = data.items as RecitationItem[];
export const BADGES: BadgeDefinition[] = badgeData.badges as BadgeDefinition[];

export function getItemsForMode(mode: ReadingMode): RecitationItem[] {
  return ALL_ITEMS.filter((item) => item.modes.includes(mode)).sort((a, b) => a.order - b.order);
}

export function getItemById(id: string): RecitationItem | undefined {
  return ALL_ITEMS.find((item) => item.id === id);
}

export function resolveSlotText(item: RecitationItem, slot: PrayerSlot): SlotLocalizedText {
  if (slot === 'asar' && item.hasSlotVariant && item.asarContent) {
    return item.asarContent;
  }
  return item.content;
}

export function resolveItemContent(
  item: RecitationItem,
  slot: PrayerSlot,
  lang: TranslationLanguageMode = 'ar-ms'
): ResolvedItemView {
  const text = resolveSlotText(item, slot);
  const locale = getUiLocale(lang);
  return {
    itemId: item.id,
    title: locale === 'ms' ? item.titleMalay : item.titleEnglish,
    arabicUthmani: text.arabicUthmani,
    rumi: text.rumi,
    translation: locale === 'ms' ? text.malayChildFriendly : text.englishChildFriendly,
    translationLang: locale,
    ayahs: text.ayahs,
    virtueTip: locale === 'ms' ? item.virtueTipMalay : item.virtueTipEnglish
  };
}

export function getDefaultSlot(hour: number, minute = 0): PrayerSlot {
  const total = hour * 60 + minute;
  // 04:30 - 14:59 -> Subuh; 15:00 - 04:29 -> Asar
  return total >= 270 && total < 900 ? 'subuh' : 'asar';
}
