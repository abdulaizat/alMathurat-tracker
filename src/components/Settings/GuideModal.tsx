import { useEffect, useRef, type ReactNode } from 'react';
import type { TranslationLanguageMode } from '../../types/mathurat';
import { t } from '../../i18n/i18n';

interface Props {
  open: boolean;
  lang: TranslationLanguageMode;
  onClose: () => void;
}

export function GuideModal({ open, lang, onClose }: Props): ReactNode {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('guideTitle', lang)}
      data-testid="guide-modal"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2>{t('guideTitle', lang)}</h2>
          <button ref={closeRef} type="button" className="ui-btn" onClick={onClose}>
            {t('close', lang)}
          </button>
        </div>
        <h3>{t('guideWhatTitle', lang)}</h3>
        <p>{t('guideWhatBody', lang)}</p>
        <h3>{t('guideSughraTitle', lang)}</h3>
        <p>{t('guideSughraBody', lang)}</p>
        <h3>{t('guideKubraTitle', lang)}</h3>
        <p>{t('guideKubraBody', lang)}</p>
        <h3>{t('guideSlotTitle', lang)}</h3>
        <p>{t('guideSlotBody', lang)}</p>
        <h3>{t('guideEtiquetteTitle', lang)}</h3>
        <p>{t('guideEtiquetteBody', lang)}</p>
      </div>
    </div>
  );
}
