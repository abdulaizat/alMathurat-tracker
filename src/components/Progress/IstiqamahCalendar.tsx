import { useMemo, useState, type ReactNode } from 'react';
import type { DailyStreakRecord, TranslationLanguageMode } from '../../types/mathurat';
import { formatDateKey, parseDateKey } from '../../engine/streakEngine';
import { getUiLocale, t } from '../../i18n/i18n';

interface Props {
  todayKey: string;
  streaks: DailyStreakRecord[];
  lang: TranslationLanguageMode;
}

function localeTagFor(lang: TranslationLanguageMode): string {
  return getUiLocale(lang) === 'ms' ? 'ms-MY' : 'en-GB';
}

function monthDate(todayKey: string, monthOffset: number): Date {
  const today = parseDateKey(todayKey);
  return new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
}

export function IstiqamahCalendar({ todayKey, streaks, lang }: Props): ReactNode {
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const localeTag = localeTagFor(lang);
  const byDate = useMemo(
    () => new Map(streaks.map((record) => [record.dateKey, record])),
    [streaks]
  );

  const firstDay = monthDate(todayKey, monthOffset);
  const year = firstDay.getFullYear();
  const monthIndex = firstDay.getMonth();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlanks = firstDay.getDay();
  const monthLabel = new Intl.DateTimeFormat(localeTag, {
    month: 'long',
    year: 'numeric'
  }).format(firstDay);

  const weekdayLabels = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(localeTag, { weekday: 'short' });
    return Array.from({ length: 7 }, (_, index) =>
      formatter.format(new Date(2024, 0, 7 + index))
    );
  }, [localeTag]);

  const days = useMemo(
    () =>
      Array.from({ length: totalDays }, (_, index) => {
        const dateKey = formatDateKey(new Date(year, monthIndex, index + 1));
        const record = byDate.get(dateKey);
        const subuh = Boolean(record?.subuhCompleted);
        const asar = Boolean(record?.asarCompleted);
        const full = subuh && asar;
        const half = (subuh || asar) && !full;
        const status = full
          ? t('calendarFull', lang)
          : half
            ? t('calendarHalf', lang)
            : t('calendarNone', lang);
        return { dateKey, full, half, status };
      }),
    [byDate, lang, monthIndex, totalDays, year]
  );

  const selectedRecord = byDate.get(selectedKey);
  const selectedDateLabel = new Intl.DateTimeFormat(localeTag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(parseDateKey(selectedKey));

  return (
    <section className="panel" aria-label={t('calendarTitle', lang)}>
      <h2>{t('calendarTitle', lang)}</h2>
      <p className="panel-sub">{t('calendarSub', lang)}</p>

      <div className="cal-header">
        <button
          type="button"
          className="ui-btn cal-nav"
          aria-label={t('prev', lang)}
          onClick={() => setMonthOffset((offset) => offset - 1)}
          data-testid="cal-prev"
        >
          ←
        </button>
        <h3 className="cal-month" data-testid="cal-month">
          {monthLabel}
        </h3>
        <button
          type="button"
          className="ui-btn cal-nav"
          aria-label={t('next', lang)}
          onClick={() => setMonthOffset((offset) => offset + 1)}
          data-testid="cal-next"
        >
          →
        </button>
      </div>

      <div className="cal-weekdays" aria-hidden="true">
        {weekdayLabels.map((label) => (
          <span key={label} className="cal-weekday">
            {label}
          </span>
        ))}
      </div>
      <div className="cal-month-grid">
        {Array.from({ length: leadingBlanks }, (_, index) => (
          <span key={`blank-${index}`} className="cal-blank" aria-hidden="true" />
        ))}
        {days.map(({ dateKey, full, half, status }) => (
          <button
            type="button"
            key={dateKey}
            className={`cal-day${full ? ' full' : half ? ' half' : ''}${
              dateKey === todayKey ? ' today' : ''
            }${dateKey === selectedKey ? ' selected' : ''}`}
            aria-label={t('calendarDayLabel', lang, { date: dateKey, status })}
            aria-pressed={dateKey === selectedKey}
            title={`${dateKey} — ${status}`}
            data-testid={`cal-${dateKey}`}
            onClick={() => setSelectedKey(dateKey)}
          >
            <span>{dateKey.slice(8)}</span>
            <span aria-hidden="true">{full ? '🌟' : half ? '⭐' : '·'}</span>
          </button>
        ))}
      </div>

      <div className="cal-detail" data-testid="cal-detail" aria-live="polite">
        <strong>{selectedDateLabel}</strong>
        <div className="daily-pills">
          <span
            className={`status-pill${selectedRecord?.subuhCompleted ? ' done' : ''}`}
            data-testid="cal-detail-subuh"
          >
            <span aria-hidden="true">{selectedRecord?.subuhCompleted ? '🌟' : '☀️'}</span>
            {t(selectedRecord?.subuhCompleted ? 'statusSubuhDone' : 'statusSubuhTodo', lang)}
          </span>
          <span
            className={`status-pill${selectedRecord?.asarCompleted ? ' done' : ''}`}
            data-testid="cal-detail-asar"
          >
            <span aria-hidden="true">{selectedRecord?.asarCompleted ? '🌙' : '🌤️'}</span>
            {t(selectedRecord?.asarCompleted ? 'statusAsarDone' : 'statusAsarTodo', lang)}
          </span>
        </div>
      </div>

      <div className="daily-pills" style={{ marginTop: 12 }}>
        <span className="status-pill">· {t('calendarLegendEmpty', lang)}</span>
        <span className="status-pill" style={{ background: 'var(--brand-accent-soft)' }}>
          ⭐ {t('calendarLegendHalf', lang)}
        </span>
        <span className="status-pill" style={{ background: 'var(--brand-accent)' }}>
          🌟 {t('calendarLegendFull', lang)}
        </span>
      </div>
    </section>
  );
}
