import type { MouseEvent, ReactNode } from 'react';
import type { TranslationLanguageMode } from '../../types/mathurat';
import { t } from '../../i18n/i18n';
import { getPlatformBridge } from '../../platform/bridge';

interface Props {
  lang: TranslationLanguageMode;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
  onCopyDiagnostics: () => void;
  diagnosticsCopied: boolean;
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }): ReactNode {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const bridge = getPlatformBridge();
    if (!bridge.isNativeAndroid) return;
    event.preventDefault();
    void bridge.openExternalUrl(href);
  };
  const isMail = href.startsWith('mailto:');
  return (
    <a
      href={href}
      target={isMail ? undefined : '_blank'}
      rel="noopener noreferrer"
      onClick={handleClick}
    >
      {children}
    </a>
  );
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
              <ExternalLink href="https://tanzil.net">{t('footerTanzil', lang)}</ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://quran.com">{t('footerQuran', lang)}</ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://www.islam.gov.my">{t('footerJakim', lang)}</ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://github.com/abdulaizat/alMathurat-tracker">
                {t('footerGithub', lang)}
              </ExternalLink>
            </li>
          </ul>
        </div>
        <div>
          <h3>{t('footerCommunity', lang)}</h3>
          <ul className="footer-links">
            <li>
              <ExternalLink href="https://github.com/abdulaizat/alMathurat-tracker/issues">
                {t('footerFeedback', lang)}
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://github.com/abdulaizat/alMathurat-tracker/issues/new?template=bug_report.md">
                {t('footerBugTemplate', lang)}
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://github.com/abdulaizat/alMathurat-tracker/issues/new?template=translation_review.md">
                {t('footerTranslationTemplate', lang)}
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://instagram.com/nurmathurat.ceria">
                Instagram @nurmathurat.ceria
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href="https://youtube.com/@NurMathuratCeria">
                YouTube @NurMathuratCeria
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href="mailto:salam@nurmathurat.example.my">
                {t('footerEmail', lang)}
              </ExternalLink>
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
