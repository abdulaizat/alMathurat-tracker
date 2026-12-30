import { beforeEach, describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../../App';
import { clearAllData, setStorageAdapter } from '../../storage/repository';
import { createIDBAdapter, resetDBConnection } from '../../storage/db';
import { ALL_ITEMS } from '../../data/datasetLoader';
import { DEFAULT_PREFERENCES } from '../../storage/db';

async function resetAll() {
  await resetDBConnection();
  setStorageAdapter(createIDBAdapter());
  await clearAllData();
  localStorage.clear();
  localStorage.setItem(
    'nmc:v1:prefs',
    JSON.stringify({ ...DEFAULT_PREFERENCES, tapDebounceMs: 0, autoAdvance: false })
  );
  // Pin slot so the test is deterministic at any CI wall-clock time.
  localStorage.setItem('nmc:v1:lastSlot', 'subuh');
  document.documentElement.lang = 'ms';
  document.documentElement.setAttribute('data-slot', 'subuh');
}

describe('Dual Translation Language Mode (PoC-6)', () => {
  beforeEach(async () => {
    await resetAll();
  });

  it('defaults to ar-ms on fresh boot with <html lang="ms">', async () => {
    render(<App />);
    await screen.findByTestId('counter-button');
    expect(document.documentElement.lang).toBe('ms');
    expect(screen.getByTestId('lang-ms')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('lang-en')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('brand-tagline').textContent).toContain('Pagi Subuh');
  });

  it('switches BM -> EN mid-session with zero progress loss and synced html lang', async () => {
    render(<App />);
    await screen.findByTestId('counter-button');

    // Jump to item alm-18-pujian-mulk (2/3) via the drawer.
    const target = ALL_ITEMS.find((item) => item.id === 'alm-18-pujian-mulk')!;
    const titleMs = target.titleMalay;
    const titleEn = target.titleEnglish;
    const drawerButton = screen
      .getAllByRole('button')
      .find((button) => button.textContent?.includes(titleMs));
    expect(drawerButton).toBeDefined();
    fireEvent.click(drawerButton!);
    expect(screen.getByTestId('item-title').textContent).toBe(titleMs);

    // Tap twice.
    await act(async () => {
      fireEvent.click(screen.getByTestId('counter-button'));
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('counter-button'));
    });
    expect(screen.getByTestId('counter-count').textContent).toBe('2');
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('lang', 'ar');
    expect(screen.getByTestId('translation-text')).toHaveAttribute('lang', 'ms');
    expect(screen.getByTestId('item-title').textContent).toBe(titleMs);
    expect(screen.getByTestId('virtue-tip').textContent).toContain(target.virtueTipMalay!);

    const started = performance.now();
    await act(async () => {
      fireEvent.click(screen.getByTestId('lang-en'));
    });
    const elapsed = performance.now() - started;

    await waitFor(() => {
      expect(document.documentElement.lang).toBe('en');
    });
    expect(elapsed).toBeLessThan(1000);
    // Progress is unchanged and active item stays the same.
    expect(screen.getByTestId('counter-count').textContent).toBe('2');
    expect(screen.getByTestId('item-title').textContent).toBe(titleEn);
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByTestId('arabic-text')).toHaveAttribute('lang', 'ar');
    expect(screen.getByTestId('translation-text')).toHaveAttribute('lang', 'en');
    expect(screen.getByTestId('virtue-tip').textContent).toContain(target.virtueTipEnglish!);
    expect(screen.getByTestId('brand-tagline').textContent).toContain('Morning Fajr');
    expect(screen.getByTestId('lang-en')).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('nmc:v1:lang')).toBe('ar-en');

    // English translation, not Malay.
    expect(screen.queryByTestId('malay-text')).toBeNull();
    const translation = screen.getByTestId('translation-text').textContent ?? '';
    expect(translation).toContain(target.content.englishChildFriendly.slice(0, 40));

    // Switch back to BM.
    await act(async () => {
      fireEvent.click(screen.getByTestId('lang-ms'));
    });
    await waitFor(() => expect(document.documentElement.lang).toBe('ms'));
    expect(screen.getByTestId('counter-count').textContent).toBe('2');
    expect(screen.getByTestId('item-title').textContent).toBe(titleMs);
  });

  it('keeps Uthmani Arabic always visible and showRumi independent in both modes', async () => {
    render(<App />);
    await screen.findByTestId('counter-button');
    expect(screen.getByTestId('arabic-text').textContent?.length).toBeGreaterThan(10);
    expect(screen.queryByTestId('rumi-text')).not.toBeNull();

    // Turn off Rumi via preferences modal.
    fireEvent.click(screen.getByRole('button', { name: /Setelan|Setelan|⚙/ }));
    const rumiToggle = await screen.findByTestId('pref-rumi');
    fireEvent.click(rumiToggle);
    fireEvent.click(screen.getByRole('button', { name: 'Tutup' }));
    expect(screen.queryByTestId('rumi-text')).toBeNull();

    // Language switch keeps Arabic and keeps Rumi hidden.
    await act(async () => {
      fireEvent.click(screen.getByTestId('lang-en'));
    });
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));
    expect(screen.getByTestId('arabic-text')).toBeInTheDocument();
    expect(screen.queryByTestId('rumi-text')).toBeNull();

    // Re-enable Rumi in EN mode.
    fireEvent.click(screen.getByRole('button', { name: /Settings/ }));
    fireEvent.click(await screen.findByTestId('pref-rumi'));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.getByTestId('rumi-text')).toBeInTheDocument();
  });

  it('persists language mode across remount (reload)', async () => {
    const first = render(<App />);
    await screen.findByTestId('counter-button');
    await act(async () => {
      fireEvent.click(screen.getByTestId('lang-en'));
    });
    await waitFor(() => expect(localStorage.getItem('nmc:v1:lang')).toBe('ar-en'));
    first.unmount();

    render(<App />);
    await screen.findByTestId('counter-button');
    await waitFor(() => {
      expect(screen.getByTestId('lang-en')).toHaveAttribute('aria-pressed', 'true');
    });
    expect(document.documentElement.lang).toBe('en');
  });
});
