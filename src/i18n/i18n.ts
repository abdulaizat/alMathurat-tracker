import type { TranslationLanguageMode, UiLocale } from '../types/mathurat';
import { STRINGS, type TranslationKey } from './strings';

export function getUiLocale(lang: TranslationLanguageMode): UiLocale {
  return lang === 'ar-en' ? 'en' : 'ms';
}

export function t(
  key: TranslationKey,
  lang: TranslationLanguageMode,
  params?: Record<string, string | number>
): string {
  const locale = getUiLocale(lang);
  let value: string = STRINGS[locale][key];
  if (params) {
    for (const [name, replacement] of Object.entries(params)) {
      value = value.replace(`{${name}}`, String(replacement));
    }
  }
  return value;
}

export function syncDocumentLang(lang: TranslationLanguageMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = getUiLocale(lang);
}

export type { TranslationKey };
