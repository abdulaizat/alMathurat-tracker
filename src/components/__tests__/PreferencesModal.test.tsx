import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { clearAllData, setStorageAdapter } from '../../storage/repository';
import { createIDBAdapter, resetDBConnection, DEFAULT_PREFERENCES } from '../../storage/db';

describe('PreferencesModal', () => {
  beforeEach(async () => {
    await resetDBConnection();
    setStorageAdapter(createIDBAdapter());
    await clearAllData();
    localStorage.clear();
    localStorage.setItem(
      'nmc:v1:prefs',
      JSON.stringify({ ...DEFAULT_PREFERENCES, tapDebounceMs: 0, autoAdvance: false })
    );
  });

  it('switches translation language mode and exports a V2 JSON payload', async () => {
    render(<App />);
    await screen.findByTestId('counter-button');
    fireEvent.click(screen.getByRole('button', { name: /Tetapan/ }));
    const modal = await screen.findByTestId('preferences-modal');
    expect(modal).toBeInTheDocument();

    const select = screen.getByTestId('pref-language');
    fireEvent.change(select, { target: { value: 'ar-en' } });
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));
    expect(localStorage.getItem('nmc:v1:lang')).toBe('ar-en');

    fireEvent.click(screen.getByTestId('export-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('backup-message').textContent).toMatch(/nurmathurat-backup-\d{4}-\d{2}-\d{2}\.json/);
    });
  });

  it('imports valid V2 JSON and rejects invalid JSON with localized error', async () => {
    render(<App />);
    await screen.findByTestId('counter-button');
    fireEvent.click(screen.getByTestId('lang-en'));
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));
    fireEvent.click(screen.getByRole('button', { name: /Settings/ }));
    await screen.findByTestId('preferences-modal');

    const validPayload = {
      app: 'nurmathurat-ceria',
      schemaVersion: 2,
      exportedAt: '2026-12-30T00:00:00.000Z',
      preferences: {
        schemaVersion: 2,
        defaultMode: 'sughra',
        translationLanguageMode: 'ar-ms',
        showRumi: true,
        arabicFontScale: 'lg',
        autoAdvance: true,
        soundEnabled: true,
        hapticsEnabled: true,
        wakeLockEnabled: true,
        tapDebounceMs: 80,
        dayBoundaryMode: 'fajr_0430'
      },
      sessions: [],
      streaks: [
        {
          dateKey: '2026-12-30',
          subuhCompleted: true,
          subuhMode: 'sughra',
          asarCompleted: false,
          asarMode: null,
          totalTaps: 5,
          updatedAt: '2026-12-30T00:00:00.000Z'
        }
      ],
      badges: []
    };

    // Invalid JSON first (English locale error).
    const user = userEvent.setup();
    const badFile = new File(['{broken'], 'bad.json', { type: 'application/json' });
    const input = screen.getByTestId('import-file') as HTMLInputElement;
    await user.upload(input, badFile);
    await waitFor(() => {
      expect(screen.getByTestId('backup-message').textContent).toContain('JSON could not be read');
    });

    // Valid V2 JSON.
    const goodFile = new File([JSON.stringify(validPayload)], 'good.json', {
      type: 'application/json'
    });
    await user.upload(input, goodFile);
    await waitFor(() => {
      expect(screen.getByTestId('backup-message').textContent).toContain('Restored: 0 sessions, 1 records, 0 badges');
    });
    // Imported preferences apply (language back to ms).
    await waitFor(() => expect(document.documentElement.lang).toBe('ms'));
  });

  it('switches display theme from settings and saves it', async () => {
    render(<App />);
    await screen.findByTestId('counter-button');
    fireEvent.click(screen.getByRole('button', { name: /Tetapan/ }));
    await screen.findByTestId('preferences-modal');
    const select = screen.getByTestId('pref-theme');
    fireEvent.change(select, { target: { value: 'dark' } });
    await waitFor(() => expect(document.documentElement.getAttribute('data-theme')).toBe('dark'));
    expect(JSON.parse(localStorage.getItem('nmc:v1:prefs') || '{}').themeMode).toBe('dark');
  });

  it('switches translation position mode and applies it to the recitation card', async () => {
    render(<App />);
    await screen.findByTestId('counter-button');
    expect(screen.getByTestId('recitation-card')).toHaveAttribute('data-position', 'below');
    fireEvent.click(screen.getByRole('button', { name: /Tetapan/ }));
    await screen.findByTestId('preferences-modal');
    const below = screen.getByTestId('pref-position-below');
    const inline = screen.getByTestId('pref-position-inline');
    expect(below).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(inline);
    await waitFor(() =>
      expect(screen.getByTestId('recitation-card')).toHaveAttribute('data-position', 'inline')
    );
    expect(inline).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('nmc:v1:prefs') || '{}').translationPosition).toBe(
      'inline'
    );
    fireEvent.click(below);
    await waitFor(() =>
      expect(screen.getByTestId('recitation-card')).toHaveAttribute('data-position', 'below')
    );
    expect(JSON.parse(localStorage.getItem('nmc:v1:prefs') || '{}').translationPosition).toBe(
      'below'
    );
  });
});
