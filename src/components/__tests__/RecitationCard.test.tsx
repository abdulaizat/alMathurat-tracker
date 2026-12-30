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
