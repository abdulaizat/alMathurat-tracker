import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { TrackerProvider, useTracker } from './context/TrackerContext';
import { AtmosphericBg } from './components/Layout/AtmosphericBg';
import { BrandFooter } from './components/Layout/BrandFooter';
import { ApkDownloadBanner } from './components/Layout/ApkDownloadBanner';
import { TopBar } from './components/Header/TopBar';
import { RecitationStage } from './components/Recitation/RecitationStage';
import { IstiqamahCalendar } from './components/Progress/IstiqamahCalendar';
import { BadgeGallery } from './components/Progress/BadgeGallery';
import { CelebrationModal } from './components/Progress/CelebrationModal';
import { PreferencesModal } from './components/Settings/PreferencesModal';
import { GuideModal } from './components/Settings/GuideModal';
import { isUsingFallbackStorage, getStorageEngineLabel } from './storage/repository';
import { getPlatformBridge } from './platform/bridge';
import { t } from './i18n/i18n';
import { ta } from './i18n/apkStrings';

type View = 'tracker' | 'progress' | 'guide';

function viewFromHash(hash: string): View {
  if (hash.startsWith('#/progress') || hash.startsWith('#/calendar')) return 'progress';
  if (hash.startsWith('#/guide')) return 'guide';
  return 'tracker';
}

function AppShell(): ReactNode {
  const {
    ready,
    session,
    slot,
    mode,
    dateKey,
    preferences,
    streaks,
    streakSummary,
    badges,
    celebration,
    closeCelebration
  } = useTracker();
  const lang = preferences.translationLanguageMode;
  const [view, setView] = useState<View>(() =>
    typeof window !== 'undefined' ? viewFromHash(window.location.hash) : 'tracker'
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [diagnosticsCopied, setDiagnosticsCopied] = useState(false);
  const [exitToast, setExitToast] = useState(false);
  const exitToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const uiStateRef = useRef({
    view,
    settingsOpen,
    guideOpen,
    celebrationOpen: celebration.open
  });
  uiStateRef.current = {
    view,
    settingsOpen,
    guideOpen,
    celebrationOpen: celebration.open
  };

  useEffect(() => {
    const handler = () => setView(viewFromHash(window.location.hash));
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  useEffect(() => {
    return () => {
      if (exitToastTimer.current) clearTimeout(exitToastTimer.current);
    };
  }, []);

  const navigate = useCallback((next: View) => {
    setView(next);
    const hash = next === 'tracker' ? '#/' : next === 'progress' ? '#/progress' : '#/guide';
    if (typeof window !== 'undefined' && window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }, []);

  const closeTopModal = useCallback(() => {
    const s = uiStateRef.current;
    if (s.settingsOpen) setSettingsOpen(false);
    else if (s.guideOpen) setGuideOpen(false);
    else if (s.celebrationOpen) closeCelebration();
  }, [closeCelebration]);

  const showExitToast = useCallback(() => {
    setExitToast(true);
    if (exitToastTimer.current) clearTimeout(exitToastTimer.current);
    exitToastTimer.current = setTimeout(() => setExitToast(false), 2000);
  }, []);

  // Native lifecycle: hide splash, register hardware Back button state machine.
  useEffect(() => {
    if (!ready) return;
    const bridge = getPlatformBridge();
    void bridge.hideSplashScreen();
    let cancelled = false;
    let handle: { remove: () => Promise<void> } | null = null;
    void bridge
      .registerBackButton({
        hasOpenModal: () => {
          const s = uiStateRef.current;
          return s.settingsOpen || s.guideOpen || s.celebrationOpen;
        },
        closeTopModal,
        getCurrentView: () => uiStateRef.current.view,
        navigateToTracker: () => navigate('tracker'),
        showExitToast
      })
      .then((registered) => {
        if (cancelled) void registered.remove();
        else handle = registered;
      })
      .catch(() => {
        /* back button unavailable */
      });
    return () => {
      cancelled = true;
      if (handle) void handle.remove();
    };
  }, [ready, closeTopModal, navigate, showExitToast]);

  // Sync native status bar with active theme + slot.
  useEffect(() => {
    void getPlatformBridge().syncStatusBar(preferences.themeMode, slot);
  }, [preferences.themeMode, slot]);

  const copyDiagnostics = useCallback(async () => {
    const info = await getPlatformBridge().getVersionInfo();
    const diagnostics = {
      appVersion: info.appVersion,
      platform: info.buildTarget,
      androidSdk: info.androidSdkInt ?? null,
      nativeBuild: info.nativeBuild ?? null,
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

        <ApkDownloadBanner lang={lang} />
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

      {exitToast && (
        <div className="exit-toast" role="status" data-testid="exit-toast">
          {ta('exitToast', lang)}
        </div>
      )}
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
