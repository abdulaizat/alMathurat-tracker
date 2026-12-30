import type { ReactNode } from 'react';
import type { BadgeRecord, TranslationLanguageMode } from '../../types/mathurat';
import { BADGES } from '../../data/datasetLoader';
import { getUiLocale, t } from '../../i18n/i18n';

interface Props {
  badges: BadgeRecord[];
  lang: TranslationLanguageMode;
}

export function BadgeGallery({ badges, lang }: Props): ReactNode {
  const owned = new Set(badges.map((badge) => badge.badgeId));
  const locale = getUiLocale(lang);
  return (
    <section className="panel" aria-label={t('badgesTitle', lang)}>
      <h2>{t('badgesTitle', lang)}</h2>
      <p className="panel-sub">{t('badgesSub', lang)}</p>
      <div className="badge-grid">
        {BADGES.map((badge) => {
          const earned = owned.has(badge.badgeId);
          return (
            <div
              key={badge.badgeId}
              className={`badge-card${earned ? ' earned' : ''}`}
              data-testid={`badge-${badge.badgeId}`}
            >
              <span className="badge-emoji" aria-hidden="true">
                {badge.icon}
              </span>
              <div className="badge-name">
                {locale === 'ms' ? badge.nameMalay : badge.nameEnglish}
              </div>
              <p className="badge-desc">
                {locale === 'ms' ? badge.descriptionMalay : badge.descriptionEnglish}
              </p>
              <p className="badge-desc">
                <strong>{earned ? t('badgeEarned', lang) : t('badgeLocked', lang)}</strong>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
