import type { ReactNode } from 'react';
import type { DailyStreakRecord, TranslationLanguageMode } from '../../types/mathurat';
import { shiftDateKey } from '../../engine/streakEngine';
import { t } from '../../i18n/i18n';

interface Props {
  todayKey: string;
  streaks: DailyStreakRecord[];
  lang: TranslationLanguageMode;
}

export function IstiqamahCalendar({ todayKey, streaks, lang }: Props): ReactNode {
  const byDate = new Map(streaks.map((record) => [record.dateKey, record]));
  const days: string[] = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    days.push(shiftDateKey(todayKey, -offset));
  }
  return (
    <section className="panel" aria-label={t('calendarTitle', lang)}>
      <h2>{t('calendarTitle', lang)}</h2>
      <p className="panel-sub">{t('calendarSub', lang)}</p>
      <div className="calendar-grid">
        {days.map((dateKey) => {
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
          return (
            <div
              key={dateKey}
              className={`cal-day${full ? ' full' : half ? ' half' : ''}`}
              aria-label={t('calendarDayLabel', lang, { date: dateKey, status })}
              title={`${dateKey} — ${status}`}
              data-testid={`cal-${dateKey}`}
            >
              <span>{dateKey.slice(8)}</span>
              <span aria-hidden="true">{full ? '🌟' : half ? '⭐' : '·'}</span>
            </div>
          );
        })}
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
