import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { IstiqamahCalendar } from '../Progress/IstiqamahCalendar';
import type { DailyStreakRecord } from '../../types/mathurat';
import { shiftDateKey } from '../../engine/streakEngine';

describe('IstiqamahCalendar', () => {
  it('renders 30 days with empty, half and full states with localized labels', () => {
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
    const { rerender } = render(
      <IstiqamahCalendar todayKey={today} streaks={streaks} lang="ar-ms" />
    );
    expect(screen.getByTestId(`cal-${today}`).className).toContain('full');
    expect(screen.getByTestId('cal-2026-12-29').className).toContain('half');
    expect(screen.getByTestId('cal-2026-12-28').className).not.toMatch(/half|full/);
    expect(screen.getByTestId(`cal-${today}`)).toHaveAttribute(
      'aria-label',
      expect.stringContaining('hari penuh')
    );
    expect(screen.getByText('Kalendar Istiqamah 30 Hari')).toBeInTheDocument();

    rerender(<IstiqamahCalendar todayKey={today} streaks={streaks} lang="ar-en" />);
    expect(screen.getByText('30-Day Istiqamah Calendar')).toBeInTheDocument();
    expect(screen.getByTestId(`cal-${today}`)).toHaveAttribute(
      'aria-label',
      expect.stringContaining('full day')
    );
  });
});
