import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { TrackerProvider } from '../../context/TrackerContext';
import { TopBar } from '../Header/TopBar';

describe('TopBar', () => {
  beforeEach(() => {
    localStorage.clear();
    // Pin slot so assertions are deterministic at any CI wall-clock time.
    localStorage.setItem('nmc:v1:lastSlot', 'subuh');
  });

  it('renders slot, mode, BM|EN pill and status pills with ARIA states', async () => {
    const onNavigate = vi.fn();
    render(
      <TrackerProvider>
        <TopBar view="tracker" onNavigate={onNavigate} onOpenSettings={() => undefined} />
      </TrackerProvider>
    );
    await screen.findByTestId('slot-subuh');
    expect(screen.getByTestId('slot-subuh')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('mode-sughra')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('lang-ms')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('brand-tagline').textContent).toContain('Pagi Subuh');
    expect(screen.getByTestId('today-date').textContent?.length).toBeGreaterThan(5);
    expect(screen.getByTestId('live-clock').textContent).toMatch(/\d{2}:\d{2}:\d{2}/);
    expect(screen.getByTestId('brand-mark').querySelector('svg')).not.toBeNull();
    expect(screen.getByTestId('pill-subuh').textContent).toContain('Belum');
  });

  it('toggles BM <-> EN without resetting session progress', async () => {
    render(
      <TrackerProvider>
        <TopBar view="tracker" onNavigate={() => undefined} onOpenSettings={() => undefined} />
      </TrackerProvider>
    );
    await screen.findByTestId('lang-en');
    await act(async () => {
      fireEvent.click(screen.getByTestId('lang-en'));
    });
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));
    expect(screen.getByTestId('lang-en')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('brand-tagline').textContent).toContain('Morning Fajr');
    expect(screen.getByTestId('slot-subuh').textContent).toContain('Fajr');
  });

  it('switches light and dark mode, updates document theme, and saves the preference', async () => {
    render(
      <TrackerProvider>
        <TopBar view="tracker" onNavigate={() => undefined} onOpenSettings={() => undefined} />
      </TrackerProvider>
    );
    await screen.findByTestId('theme-dark');
    await waitFor(() => expect(document.documentElement.getAttribute('data-theme')).toBe('light'));
    expect(screen.getByTestId('theme-light')).toHaveAttribute('aria-pressed', 'true');
    await act(async () => {
      fireEvent.click(screen.getByTestId('theme-dark'));
    });
    await waitFor(() => expect(document.documentElement.getAttribute('data-theme')).toBe('dark'));
    expect(screen.getByTestId('theme-dark')).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('nmc:v1:prefs') || '{}').themeMode).toBe('dark');
    fireEvent.click(screen.getByTestId('theme-light'));
    await waitFor(() => expect(document.documentElement.getAttribute('data-theme')).toBe('light'));
  });
});
