import type { ReactNode } from 'react';
import type { DailyStreakRecord, TranslationLanguageMode } from '../../types/mathurat';
import { t } from '../../i18n/i18n';

export function DailyStatusPills({
  todayRecord,
  lang
}: {
  todayRecord?: DailyStreakRecord;
  lang: TranslationLanguageMode;
}): ReactNode {
  const subuhDone = Boolean(todayRecord?.subuhCompleted);
  const asarDone = Boolean(todayRecord?.asarCompleted);
  return (
    <div className="daily-pills" aria-label={t('statusLabel', lang)}>
      <span className={`status-pill${subuhDone ? ' done' : ''}`} data-testid="pill-subuh">
        <span aria-hidden="true">{subuhDone ? '🌟' : '☀️'}</span>
        {t(subuhDone ? 'statusSubuhDone' : 'statusSubuhTodo', lang)}
      </span>
      <span className={`status-pill${asarDone ? ' done' : ''}`} data-testid="pill-asar">
        <span aria-hidden="true">{asarDone ? '🌙' : '🌤️'}</span>
        {t(asarDone ? 'statusAsarDone' : 'statusAsarTodo', lang)}
      </span>
    </div>
  );
}
