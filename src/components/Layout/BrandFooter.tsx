import type { ReactNode } from 'react';
import type { TranslationLanguageMode } from '../../types/mathurat';
import { t } from '../../i18n/i18n';

interface Props {
  lang: TranslationLanguageMode;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
  onCopyDiagnostics: () => void;
  diagnosticsCopied: boolean;
}

export function BrandFooter({
  lang,
  onOpenGuide,
  onOpenBackup,
  onCopyDiagnostics,
  diagnosticsCopied
}: Props): ReactNode {
  return (
    <footer className="brand-footer">
      <div className="footer-inner">
        <div>
          <h3>NurMathurat Ceria</h3>
          <p className="footer-legal">{t('brandTagline', lang)}</p>
          <p className="footer-legal" style={{ marginTop: 8 }}>
            {t('footerStory', lang)}
          </p>
          <p className="footer-legal" style={{ marginTop: 8 }}>
            <strong>{lang === 'ar-ms' ? 'Penafian' : 'Disclaimer'}:</strong>{' '}
            {t('footerDisclaimer', lang)}
          </p>
        </div>
        <div>
          <h3>{t('footerUseful', lang)}</h3>
          <ul className="footer-links">
            <li>
              <button type="button" className="ui-btn" onClick={onOpenGuide}>
                {t('footerGuide', lang)}
              </button>
            </li>
            <li>
              <button type="button" className="ui-btn" onClick={onOpenBackup}>
                {t('footerBackup', lang)}
              </button>
            </li>
            <li>
              <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer">
                {t('footerTanzil', lang)}
              </a>
            </li>
            <li>
              <a href="https://quran.com" target="_blank" rel="noopener noreferrer">
                {t('footerQuran', lang)}
              </a>
            </li>
            <li>
              <a href="https://www.islam.gov.my" target="_blank" rel="noopener noreferrer">
                {t('footerJakim', lang)}
              </a>
            </li>
            <li>
              <a
                href="https://github.com/abdulaizat/alMathurat-tracker"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('footerGithub', lang)}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3>{t('footerCommunity', lang)}</h3>
          <ul className="footer-links">
            <li>
              <a
                href="https://github.com/abdulaizat/alMathurat-tracker/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('footerFeedback', lang)}
              </a>
            </li>
            <li>
              <a
                href="https://github.com/abdulaizat/alMathurat-tracker/issues/new?template=bug_report.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('footerBugTemplate', lang)}
              </a>
            </li>
            <li>
              <a
                href="https://github.com/abdulaizat/alMathurat-tracker/issues/new?template=translation_review.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('footerTranslationTemplate', lang)}
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com/nurmathurat.ceria"
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram @nurmathurat.ceria
              </a>
            </li>
            <li>
              <a
                href="https://youtube.com/@NurMathuratCeria"
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube @NurMathuratCeria
              </a>
            </li>
            <li>
              <a href="mailto:salam@nurmathurat.example.my">{t('footerEmail', lang)}</a>
            </li>
            <li>
              <button type="button" className="ui-btn" onClick={onCopyDiagnostics}>
                {diagnosticsCopied ? t('footerDiagnosticsCopied', lang) : t('footerDiagnostics', lang)}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
