import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RecitationCard } from '../Recitation/RecitationCard';
import { ALL_ITEMS } from '../../data/datasetLoader';
import type { UserPreferences } from '../../types/mathurat';
import { DEFAULT_PREFERENCES } from '../../storage/db';

const item = ALL_ITEMS.find((entry) => entry.id === 'alm-18-pujian-mulk')!;

function prefs(patch: Partial<UserPreferences>): UserPreferences {
  return { ...DEFAULT_PREFERENCES, ...patch };
}

describe('RecitationCard', () => {
  it('always renders Uthmani Arabic with rtl + lang=ar in ar-ms and ar-en', () => {
    const { rerender } = render(
      <RecitationCard item={item} slot="subuh" preferences={prefs({ translationLanguageMode: 'ar-ms' })} />
    );
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('lang', 'ar');
    expect(screen.getByTestId('item-title').textContent).toBe(item.titleMalay);
    expect(screen.getByTestId('translation-text')).toHaveAttribute('lang', 'ms');
    expect(screen.getByTestId('virtue-tip').textContent).toContain(item.virtueTipMalay!);

    rerender(
      <RecitationCard item={item} slot="subuh" preferences={prefs({ translationLanguageMode: 'ar-en' })} />
    );
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('lang', 'ar');
    expect(screen.getByTestId('item-title').textContent).toBe(item.titleEnglish);
    expect(screen.getByTestId('translation-text')).toHaveAttribute('lang', 'en');
    expect(screen.getByTestId('virtue-tip').textContent).toContain(item.virtueTipEnglish!);
  });

  it('renders verse numbers for every Quran ayah in Arabic and translation', () => {
    const quranItem = ALL_ITEMS.find((entry) => entry.id === 'alm-03-baqarah-255-257')!;
    const { rerender } = render(
      <RecitationCard
        item={quranItem}
        slot="subuh"
        preferences={prefs({ translationLanguageMode: 'ar-ms', showRumi: false })}
      />
    );
    const arabic = screen.getByTestId('arabic-text');
    expect(arabic).toHaveAttribute('dir', 'rtl');
    expect(arabic).toHaveAttribute('lang', 'ar');
    for (const number of [255, 256, 257]) {
      expect(screen.getByTestId(`arabic-ayah-${number}`)).toBeInTheDocument();
      expect(screen.getByTestId(`translation-ayah-${number}`)).toBeInTheDocument();
    }
    expect(screen.queryByTestId('arabic-ayah-1')).toBeNull();
    expect(screen.getByTestId('arabic-ayah-number-255').textContent).toBe('٢٥٥');
    expect(screen.getByTestId('arabic-ayah-number-256').textContent).toBe('٢٥٦');
    expect(screen.getByTestId('arabic-ayah-number-257').textContent).toBe('٢٥٧');
    expect(screen.getByTestId('translation-ayah-number-255').textContent).toBe('255');
    expect(screen.getByTestId('translation-ayah-255').textContent).toContain('Kursi-Nya');
    expect(screen.getByTestId('translation-ayah-256').textContent).toContain('Tiada paksaan');
    expect(screen.getByTestId('translation-ayah-257').textContent).toContain('penghuni neraka');
    expect(screen.getByTestId('arabic-ayah-number-255')).toHaveAttribute('aria-label', 'Ayat 255');
    expect(screen.getByTestId('translation-ayah-number-255')).toHaveAttribute('aria-label', 'Ayat 255');

    rerender(
      <RecitationCard
        item={quranItem}
        slot="subuh"
        preferences={prefs({ translationLanguageMode: 'ar-en', showRumi: false })}
      />
    );
    expect(screen.getByTestId('translation-text')).toHaveAttribute('lang', 'en');
    expect(screen.getByTestId('translation-ayah-255').textContent).toContain('His Kursi');
    expect(screen.getByTestId('translation-ayah-256').textContent).toContain('There is no forcing');
    expect(screen.getByTestId('translation-ayah-257').textContent).toContain('people of the Fire');
    expect(screen.getByTestId('translation-ayah-number-257')).toHaveAttribute('aria-label', 'Verse 257');
  });

  it('toggles Rumi independently and switches Pagi/Petang phrasing', () => {
    const { rerender } = render(
      <RecitationCard
        item={item}
        slot="subuh"
        preferences={prefs({ showRumi: false, translationLanguageMode: 'ar-en' })}
      />
    );
    expect(screen.queryByTestId('rumi-text')).toBeNull();
    expect(screen.getByTestId('arabic-text').textContent).toContain('أَصْبَحْنَا');

    rerender(
      <RecitationCard
        item={item}
        slot="asar"
        preferences={prefs({ showRumi: true, translationLanguageMode: 'ar-en' })}
      />
    );
    expect(screen.getByTestId('rumi-text').textContent).toContain('Amssaina');
    expect(screen.getByTestId('arabic-text').textContent).toContain('أَمْسَيْنَا');
    expect(screen.getByTestId('translation-text').textContent).toContain('Evening');
  });
});
