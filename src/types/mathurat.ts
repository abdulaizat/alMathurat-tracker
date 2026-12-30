export type ReadingMode = 'sughra' | 'kubra';
export type PrayerSlot = 'subuh' | 'asar';
export type ArabicFontScale = 'sm' | 'md' | 'lg' | 'xl';
export type TranslationLanguageMode = 'ar-ms' | 'ar-en';
export type UiLocale = 'ms' | 'en';
export type ThemeMode = 'light' | 'dark';
export type TranslationPosition = 'below' | 'inline';

export interface QuranAyah {
  number: number;
  arabicUthmani: string;
  malayChildFriendly: string;
  englishChildFriendly: string;
}

export interface SlotLocalizedText {
  arabicUthmani: string;
  rumi: string;
  malayChildFriendly: string;
  englishChildFriendly: string;
  ayahs?: QuranAyah[];
}

export interface ResolvedItemView {
  itemId: string;
  title: string;
  arabicUthmani: string;
  rumi: string;
  translation: string;
  translationLang: UiLocale;
  ayahs?: QuranAyah[];
  virtueTip?: string;
}

export interface RecitationItem {
  id: string;
  order: number;
  jakimRefPage?: number;
  titleMalay: string;
  titleEnglish: string;
  sourceRef: string;
  category: 'quran' | 'zikir' | 'doa' | 'selawat';
  modes: ReadingMode[];
  targetCount: number;
  jakimPrintedCount?: number;
  standardRecitationCount?: number;
  hasSlotVariant: boolean;
  content: SlotLocalizedText;
  asarContent?: SlotLocalizedText;
  virtueTipMalay?: string;
  virtueTipEnglish?: string;
}

export interface BadgeDefinition {
  badgeId: string;
  icon: string;
  nameMalay: string;
  nameEnglish: string;
  descriptionMalay: string;
  descriptionEnglish: string;
}

export type BadgeCriteria =
  | 'first_subuh'
  | 'first_asar'
  | 'streak_3'
  | 'streak_7'
  | 'kubra_complete'
  | 'streak_30';

export interface ItemProgress {
  itemId: string;
  count: number;
  targetCount: number;
  completedAt: string | null;
}

export interface RecitationSession {
  id: string;
  schemaVersion: 1;
  dateKey: string;
  slot: PrayerSlot;
  activeMode: ReadingMode;
  activeItemId: string;
  items: Record<string, ItemProgress>;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
  lastTapAtMs?: number;
}

export interface DailyStreakRecord {
  dateKey: string;
  subuhCompleted: boolean;
  subuhMode: ReadingMode | null;
  asarCompleted: boolean;
  asarMode: ReadingMode | null;
  totalTaps: number;
  updatedAt: string;
}

export interface BadgeRecord {
  badgeId: string;
  unlockedAt: string;
}

/** Active v2 preferences schema. `showMalay`/`showEnglish` are retired. */
export interface UserPreferences {
  schemaVersion: 2;
  defaultMode: ReadingMode;
  translationLanguageMode: TranslationLanguageMode;
  showRumi: boolean;
  arabicFontScale: ArabicFontScale;
  autoAdvance: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  wakeLockEnabled: boolean;
  tapDebounceMs: number;
  dayBoundaryMode: 'fajr_0430' | 'midnight_0000';
  themeMode: ThemeMode;
  translationPosition: TranslationPosition;
}

/** Legacy v1 preferences — retained only for deterministic v1 -> v2 migration. */
export interface LegacyUserPreferencesV1 {
  schemaVersion: 1;
  defaultMode: ReadingMode;
  showRumi: boolean;
  showMalay: boolean;
  showEnglish: boolean;
  arabicFontScale: ArabicFontScale;
  autoAdvance: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  wakeLockEnabled: boolean;
  tapDebounceMs: number;
  dayBoundaryMode: 'fajr_0430' | 'midnight_0000';
}

export interface ExportPayloadV1 {
  app: 'nurmathurat-ceria';
  schemaVersion: 1;
  exportedAt: string;
  preferences: LegacyUserPreferencesV1;
  sessions: RecitationSession[];
  streaks: DailyStreakRecord[];
  badges: BadgeRecord[];
}

export interface ExportPayloadV2 {
  app: 'nurmathurat-ceria';
  schemaVersion: 2;
  exportedAt: string;
  preferences: UserPreferences;
  sessions: RecitationSession[];
  streaks: DailyStreakRecord[];
  badges: BadgeRecord[];
}

export interface ImportSummary {
  sessions: number;
  streaks: number;
  badges: number;
  preferences: boolean;
}

export interface SessionStats {
  completedItems: number;
  totalItems: number;
  totalTapsDone: number;
  totalTapsTarget: number;
  percent: number;
}

export type RecitationAction =
  | { type: 'TAP'; itemId: string; timestamp: number; debounceMs?: number }
  | { type: 'UNDO'; itemId: string }
  | { type: 'RESET_ITEM'; itemId: string }
  | { type: 'RESET_SESSION' }
  | { type: 'SET_MODE'; mode: ReadingMode; firstItemId: string }
  | { type: 'SET_ACTIVE_ITEM'; itemId: string }
  | { type: 'NEXT_INCOMPLETE'; items: RecitationItem[] };
