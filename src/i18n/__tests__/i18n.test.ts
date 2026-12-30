import { describe, expect, it } from 'vitest';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { STRINGS } from '../strings';
import { getUiLocale, syncDocumentLang, t } from '../i18n';

describe('i18n dictionary (T-033, NFR-018)', () => {
  it('has 100% key parity between ms and en', () => {
    const msKeys = Object.keys(STRINGS.ms).sort();
    const enKeys = Object.keys(STRINGS.en).sort();
    expect(enKeys).toEqual(msKeys);
    expect(msKeys.length).toBeGreaterThan(50);
  });

  it('has zero empty strings in either locale', () => {
    for (const locale of ['ms', 'en'] as const) {
      for (const [key, value] of Object.entries(STRINGS[locale])) {
        expect(value.trim().length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('interpolates parameters and resolves locale', () => {
    expect(t('progressSummary', 'ar-ms', { done: 12, total: 25 })).toBe('12 / 25 zikir selesai');
    expect(t('progressSummary', 'ar-en', { done: 12, total: 25 })).toBe(
      '12 / 25 dhikr completed'
    );
    expect(getUiLocale('ar-ms')).toBe('ms');
    expect(getUiLocale('ar-en')).toBe('en');
  });

  it('syncs document.documentElement.lang', () => {
    syncDocumentLang('ar-en');
    expect(document.documentElement.lang).toBe('en');
    syncDocumentLang('ar-ms');
    expect(document.documentElement.lang).toBe('ms');
  });

  it('gzipped strings.ts dictionary stays under 4 KB', () => {
    const source = readFileSync('src/i18n/strings.ts');
    const gz = gzipSync(source).length;
    expect(gz).toBeLessThan(4096);
  });
});
