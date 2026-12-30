import { useEffect, useState, type ReactNode } from 'react';
import type { TranslationLanguageMode } from '../../types/mathurat';
import { t } from '../../i18n/i18n';

interface Props {
  count: number;
  target: number;
  title: string;
  lang: TranslationLanguageMode;
  disabled?: boolean;
  onTap: () => void;
  onUndo: () => void;
  onResetItem: () => void;
  onResetSession: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function TactileCounter({
  count,
  target,
  title,
  lang,
  disabled = false,
  onTap,
  onUndo,
  onResetItem,
  onResetSession,
  onPrev,
  onNext
}: Props): ReactNode {
  const [confirmResetItem, setConfirmResetItem] = useState(false);
  const [confirmResetSession, setConfirmResetSession] = useState(false);

  useEffect(() => {
    if (!confirmResetItem) return;
    const timer = setTimeout(() => setConfirmResetItem(false), 3500);
    return () => clearTimeout(timer);
  }, [confirmResetItem]);

  useEffect(() => {
    if (!confirmResetSession) return;
    const timer = setTimeout(() => setConfirmResetSession(false), 3500);
    return () => clearTimeout(timer);
  }, [confirmResetSession]);

  const clamped = Math.min(count, target);
  const percent = target > 0 ? Math.min(clamped / target, 1) : 0;
  const complete = target > 0 && clamped >= target;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  return (
    <section className="counter-dock reveal" style={{ ['--stagger-index' as string]: 2 }}>
      <div className="counter-wrap">
        <svg className="counter-ring" viewBox="0 0 136 136" aria-hidden="true">
          <circle className="ring-track" cx="68" cy="68" r={radius} />
          <circle
            className={`ring-fill${complete ? ' complete' : ''}`}
            cx="68"
            cy="68"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - percent)}
          />
        </svg>
        <button
          type="button"
          className={`counter-btn${complete ? ' completed pulse-complete' : ''}`}
          onClick={onTap}
          disabled={disabled || complete}
          aria-label={t('counterAria', lang, { title, count: clamped, target })}
          data-testid="counter-button"
        >
          <span className="counter-count" data-testid="counter-count">
            {clamped}
          </span>
          <span className="counter-target">/ {target}</span>
          <span className="counter-target">{complete ? t('counterDone', lang) : t('counterTap', lang)}</span>
        </button>
      </div>

      <div className="counter-actions">
        <button type="button" className="ui-btn" onClick={onPrev} data-testid="prev-btn">
          {t('prev', lang)}
        </button>
        <button
          type="button"
          className="ui-btn"
          onClick={onUndo}
          disabled={clamped <= 0}
          data-testid="undo-btn"
        >
          {t('undo', lang)}
        </button>
        <button type="button" className="ui-btn" onClick={onNext} data-testid="next-btn">
          {t('next', lang)}
        </button>
      </div>

      <div className="counter-actions">
        <button
          type="button"
          className="ui-btn"
          onClick={() => {
            if (confirmResetItem) {
              onResetItem();
              setConfirmResetItem(false);
            } else {
              setConfirmResetItem(true);
            }
          }}
          data-testid="reset-item-btn"
        >
          {confirmResetItem ? t('resetItemConfirm', lang) : t('resetItem', lang)}
        </button>
        <button
          type="button"
          className="ui-btn"
          onClick={() => {
            if (confirmResetSession) {
              onResetSession();
              setConfirmResetSession(false);
            } else {
              setConfirmResetSession(true);
            }
          }}
          data-testid="reset-session-btn"
        >
          {confirmResetSession ? t('resetSessionConfirm', lang) : t('resetSession', lang)}
        </button>
      </div>
    </section>
  );
}
