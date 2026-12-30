import { useEffect, useRef, type ReactNode } from 'react';
import { useTracker } from '../../context/TrackerContext';
import { BADGES } from '../../data/datasetLoader';
import { getUiLocale, t } from '../../i18n/i18n';

const CONFETTI_COLORS = ['#F59E0B', '#0F8B6D', '#D96B27', '#2B59C3', '#EAB308'];

export function CelebrationModal(): ReactNode {
  const { celebration, closeCelebration, preferences } = useTracker();
  const lang = preferences.translationLanguageMode;
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const locale = getUiLocale(lang);

  useEffect(() => {
    if (!celebration.open) return;
    closeRef.current?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCelebration();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [celebration.open, closeCelebration]);

  if (!celebration.open) return null;

  const newBadges = BADGES.filter((badge) => celebration.newBadges.includes(badge.badgeId));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('celebrationTitle', lang)}
      data-testid="celebration-modal"
    >
      <div className="modal-card" style={{ position: 'relative', overflow: 'hidden' }}>
        <div aria-hidden="true">
          {Array.from({ length: 18 }).map((_, index) => (
            <span
              key={index}
              className="confetti-piece"
              style={{
                left: `${(index * 5.5) % 100}%`,
                background: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
                animationDelay: `${(index % 6) * 0.12}s`
              }}
            />
          ))}
        </div>
        <div className="modal-header">
          <h2>🎉 {t('celebrationTitle', lang)}</h2>
        </div>
        <p>
          {t('celebrationBody', lang, {
            mode: celebration.mode === 'sughra' ? 'Sughra' : 'Kubra',
            slot: celebration.slot === 'subuh' ? 'Subuh' : 'Asar'
          })}
        </p>
        {newBadges.length > 0 && (
          <div>
            <p>
              <strong>{t('celebrationBadges', lang)}</strong>
            </p>
            <div className="badge-grid">
              {newBadges.map((badge) => (
                <div key={badge.badgeId} className="badge-card earned">
                  <span className="badge-emoji" aria-hidden="true">
                    {badge.icon}
                  </span>
                  <div className="badge-name">
                    {locale === 'ms' ? badge.nameMalay : badge.nameEnglish}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="counter-actions" style={{ marginTop: 16 }}>
          <button
            ref={closeRef}
            type="button"
            className="ui-btn ui-btn-primary"
            onClick={closeCelebration}
            data-testid="celebration-close"
          >
            {t('celebrationContinue', lang)}
          </button>
        </div>
      </div>
    </div>
  );
}
