import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { IstiqamahCalendar } from '../Progress/IstiqamahCalendar';
import type { DailyStreakRecord } from '../../types/mathurat';
import { shiftDateKey } from '../../engine/streakEngine';

describe('IstiqamahCalendar', () => {
  const today = '2026-12-30';
  const streaks: DailyStreakRecord[] = [
    {
      dateKey: today,
      subuhCompleted: true,
      subuhMode: 'sughra',
      asarCompleted: true,
      asarMode: 'kubra',
      totalTaps: 10,
      updatedAt: '2026-12-30T00:00:00.000Z'
    },
    {
      dateKey: shiftDateKey(today, -1),
      subuhCompleted: true,
      subuhMode: 'sughra',
      asarCompleted: false,
      asarMode: null,
      totalTaps: 5,
      updatedAt: '2026-12-29T00:00:00.000Z'
    }
  ];

  it('renders the month with empty, half and full states with localized labels', () => {
    const { rerender } = render(
      <IstiqamahCalendar todayKey={today} streaks={streaks} lang="ar-ms" />
    );
    expect(screen.getByTestId(`cal-${today}`).className).toContain('full');
    expect(screen.getByTestId('cal-2026-12-29').className).toContain('half');
    expect(screen.getByTestId('cal-2026-12-28').className).not.toMatch(/half|full/);
    expect(screen.getByTestId(`cal-${today}`).className).toContain('today');
    expect(screen.getByTestId(`cal-${today}`)).toHaveAttribute(
      'aria-label',
      expect.stringContaining('hari penuh')
    );
    expect(screen.getByText('Kalendar Istiqamah')).toBeInTheDocument();
    expect(screen.getByTestId('cal-month').textContent).toMatch(/Disember|December/);

    rerender(<IstiqamahCalendar todayKey={today} streaks={streaks} lang="ar-en" />);
    expect(screen.getByText('Istiqamah Calendar')).toBeInTheDocument();
    expect(screen.getByTestId(`cal-${today}`)).toHaveAttribute(
      'aria-label',
      expect.stringContaining('full day')
    );
  });

  it('navigates months and shows the selected day status', () => {
    render(<IstiqamahCalendar todayKey={today} streaks={streaks} lang="ar-en" />);
    fireEvent.click(screen.getByTestId('cal-prev'));
    expect(screen.getByTestId('cal-2026-11-30')).toBeInTheDocument();
    expect(screen.queryByTestId(`cal-${today}`)).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('cal-2026-11-15'));
    expect(screen.getByTestId('cal-detail').textContent).toContain('November');
    expect(screen.getByTestId('cal-detail-subuh').textContent).toContain('Fajr To Do');
    expect(screen.getByTestId('cal-detail-asar').textContent).toContain('Asr To Do');

    fireEvent.click(screen.getByTestId('cal-next'));
    fireEvent.click(screen.getByTestId('cal-2026-12-29'));
    expect(screen.getByTestId('cal-detail-subuh').textContent).toContain('Fajr Done');
    expect(screen.getByTestId('cal-detail-asar').textContent).toContain('Asr To Do');
  });
});
