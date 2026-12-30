import type { ReactNode } from 'react';
import { useTracker } from '../../context/TrackerContext';
import { DailyStatusPills } from './DailyStatusPills';
import { getUiLocale, t } from '../../i18n/i18n';
import { parseDateKey } from '../../engine/streakEngine';

interface Props {
  view: 'tracker' | 'progress' | 'guide';
  onNavigate: (view: 'tracker' | 'progress' | 'guide') => void;
  onOpenSettings: () => void;
}

export function TopBar({ view, onNavigate, onOpenSettings }: Props): ReactNode {
  const { slot, setSlot, mode, setMode, dateKey, todayRecord, preferences, updatePreferences } =
    useTracker();
  const lang = preferences.translationLanguageMode;
  const msActive = lang === 'ar-ms';
  const enActive = lang === 'ar-en';
  const localeTag = getUiLocale(lang) === 'ms' ? 'ms-MY' : 'en-GB';
  const todayLabel = new Intl.DateTimeFormat(localeTag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(parseDateKey(dateKey));
  return (
    <header className="topbar reveal" style={{ ['--stagger-index' as string]: 0 }}>
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          ✦
        </div>
        <div>
          <h1 className="brand-title">NurMathurat Ceria</h1>
          <p className="brand-tagline" data-testid="brand-tagline">
            {t('brandTagline', lang)}
          </p>
          <p className="today-date" data-testid="today-date">
            {todayLabel}
          </p>
        </div>
      </div>

      <div className="segmented" role="group" aria-label={t('slotGroupLabel', lang)}>
        <button
          type="button"
          aria-pressed={slot === 'subuh'}
          onClick={() => setSlot('subuh')}
          data-testid="slot-subuh"
        >
          {t('slotSubuh', lang)}
        </button>
        <button
          type="button"
          aria-pressed={slot === 'asar'}
          onClick={() => setSlot('asar')}
          data-testid="slot-asar"
        >
          {t('slotAsar', lang)}
        </button>
      </div>

      <div className="segmented" role="group" aria-label={t('modeGroupLabel', lang)}>
        <button
          type="button"
          aria-pressed={mode === 'sughra'}
          onClick={() => setMode('sughra')}
          data-testid="mode-sughra"
        >
          {t('modeSughra', lang)}
        </button>
        <button
          type="button"
          aria-pressed={mode === 'kubra'}
          onClick={() => setMode('kubra')}
          data-testid="mode-kubra"
        >
          {t('modeKubra', lang)}
        </button>
      </div>

      {/* One-tap BM | EN dual translation language pill */}
      <div className="segmented" role="group" aria-label={t('langGroupLabel', lang)}>
        <button
          type="button"
          aria-pressed={msActive}
          onClick={() => updatePreferences({ translationLanguageMode: 'ar-ms' })}
          data-testid="lang-ms"
        >
          {t('langMs', 'ar-ms')}
        </button>
        <button
          type="button"
          aria-pressed={enActive}
          onClick={() => updatePreferences({ translationLanguageMode: 'ar-en' })}
          data-testid="lang-en"
        >
          {t('langEn', 'ar-en')}
        </button>
      </div>

      <DailyStatusPills todayRecord={todayRecord} lang={lang} />

      <nav className="view-tabs" aria-label={t('navLabel', lang)}>
        <button
          type="button"
          className="ui-btn"
          aria-current={view === 'tracker' ? 'page' : undefined}
          onClick={() => onNavigate('tracker')}
        >
          {t('navTracker', lang)}
        </button>
        <button
          type="button"
          className="ui-btn"
          aria-current={view === 'progress' ? 'page' : undefined}
          onClick={() => onNavigate('progress')}
        >
          {t('navProgress', lang)}
        </button>
        <button
          type="button"
          className="ui-btn"
          aria-current={view === 'guide' ? 'page' : undefined}
          onClick={() => onNavigate('guide')}
        >
          {t('navGuide', lang)}
        </button>
        <button type="button" className="ui-btn ui-btn-primary" onClick={onOpenSettings}>
          {t('settings', lang)}
        </button>
      </nav>
    </header>
  );
}
