import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { TrackerProvider, useTracker } from './context/TrackerContext';
import { AtmosphericBg } from './components/Layout/AtmosphericBg';
import { BrandFooter } from './components/Layout/BrandFooter';
import { TopBar } from './components/Header/TopBar';
import { RecitationStage } from './components/Recitation/RecitationStage';
import { IstiqamahCalendar } from './components/Progress/IstiqamahCalendar';
import { BadgeGallery } from './components/Progress/BadgeGallery';
import { CelebrationModal } from './components/Progress/CelebrationModal';
import { PreferencesModal } from './components/Settings/PreferencesModal';
import { GuideModal } from './components/Settings/GuideModal';
import { isUsingFallbackStorage, getStorageEngineLabel } from './storage/repository';
import { t } from './i18n/i18n';

type View = 'tracker' | 'progress' | 'guide';

function viewFromHash(hash: string): View {
  if (hash.startsWith('#/progress') || hash.startsWith('#/calendar')) return 'progress';
  if (hash.startsWith('#/guide')) return 'guide';
  return 'tracker';
}

function AppShell(): ReactNode {
  const { ready, session, slot, mode, dateKey, preferences, streaks, streakSummary, badges } =
    useTracker();
  const lang = preferences.translationLanguageMode;
  const [view, setView] = useState<View>(() =>
    typeof window !== 'undefined' ? viewFromHash(window.location.hash) : 'tracker'
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [diagnosticsCopied, setDiagnosticsCopied] = useState(false);

  useEffect(() => {
    const handler = () => setView(viewFromHash(window.location.hash));
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  const navigate = useCallback((next: View) => {
    setView(next);
    const hash = next === 'tracker' ? '#/' : next === 'progress' ? '#/progress' : '#/guide';
    if (typeof window !== 'undefined' && window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }, []);

  const copyDiagnostics = useCallback(async () => {
    const diagnostics = {
      appVersion: '2.0.0',
      mode,
      slot,
      translationLanguageMode: lang,
      viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown',
      storageEngine: getStorageEngineLabel()
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(diagnostics));
    } catch {
      /* clipboard unavailable */
    }
    setDiagnosticsCopied(true);
    setTimeout(() => setDiagnosticsCopied(false), 2000);
  }, [lang, mode, slot]);

  if (!ready || !session) {
    return (
      <div className="app-shell">
        <AtmosphericBg slot={slot} />
        <main className="app-main">
          <p role="status">NurMathurat Ceria…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <AtmosphericBg slot={slot} />
      <main className="app-main">
        <TopBar
          view={view}
          onNavigate={navigate}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {isUsingFallbackStorage() && (
          <div className="error-banner" role="status" data-testid="fallback-banner">
            {t('fallbackBanner', lang)}
          </div>
        )}

        {view === 'tracker' && <RecitationStage />}

        {view === 'progress' && (
          <>
            <section className="panel" aria-label={t('streakTitle', lang)}>
              <h2>{t('streakTitle', lang)}</h2>
              <div className="calendar-grid">
                <div className="cal-day">
                  <strong>{streakSummary.currentStreak}</strong>
                  <span>{t('streakCurrent', lang)}</span>
                </div>
                <div className="cal-day">
                  <strong>{streakSummary.bestStreak}</strong>
                  <span>{t('streakBest', lang)}</span>
                </div>
                <div className="cal-day">
                  <strong>{streakSummary.fullDayCurrentStreak}</strong>
                  <span>{t('fullDayCurrent', lang)}</span>
                </div>
                <div className="cal-day">
                  <strong>{streakSummary.totalSessionsCompleted}</strong>
                  <span>{t('totalSessions', lang)}</span>
                </div>
              </div>
            </section>
            <IstiqamahCalendar todayKey={dateKey} streaks={streaks} lang={lang} />
            <BadgeGallery badges={badges} lang={lang} />
          </>
        )}

        {view === 'guide' && (
          <section className="panel" data-testid="guide-view">
            <h2>{t('guideWhatTitle', lang)}</h2>
            <p>{t('guideWhatBody', lang)}</p>
            <h3>{t('guideSughraTitle', lang)}</h3>
            <p>{t('guideSughraBody', lang)}</p>
            <h3>{t('guideKubraTitle', lang)}</h3>
            <p>{t('guideKubraBody', lang)}</p>
            <h3>{t('guideSlotTitle', lang)}</h3>
            <p>{t('guideSlotBody', lang)}</p>
            <h3>{t('guideEtiquetteTitle', lang)}</h3>
            <p>{t('guideEtiquetteBody', lang)}</p>
          </section>
        )}
      </main>

      <BrandFooter
        lang={lang}
        onOpenGuide={() => setGuideOpen(true)}
        onOpenBackup={() => setSettingsOpen(true)}
        onCopyDiagnostics={() => void copyDiagnostics()}
        diagnosticsCopied={diagnosticsCopied}
      />

      <CelebrationModal />
      <PreferencesModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <GuideModal open={guideOpen} lang={lang} onClose={() => setGuideOpen(false)} />
    </div>
  );
}

export default function App(): ReactNode {
  return (
    <TrackerProvider>
      <AppShell />
    </TrackerProvider>
  );
}
