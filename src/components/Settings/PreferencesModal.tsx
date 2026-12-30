import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { useTracker } from '../../context/TrackerContext';
import { exportAllData, importAllData, parseImportJson } from '../../storage/backupService';
import { t } from '../../i18n/i18n';
import type { TranslationKey } from '../../i18n/strings';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function PreferencesModal({ open, onClose }: Props): ReactNode {
  const { preferences, updatePreferences, refreshHistory } = useTracker();
  const lang = preferences.translationLanguageMode;
  const [message, setMessage] = useState<
    { kind: 'error' | 'success'; text: string } | null
  >(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (open) setMessage(null);
  }, [open]);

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

  const handleExport = async () => {
    const payload = await exportAllData();
    const dateKey = payload.exportedAt.slice(0, 10);
    const filename = `nurmathurat-backup-${dateKey}.json`;
    const text = JSON.stringify(payload, null, 2);
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      /* download unavailable in this environment */
    }
    setMessage({ kind: 'success', text: filename });
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = parseImportJson(text);
    if (!result.ok) {
      setMessage({ kind: 'error', text: t(result.errorKey as TranslationKey, lang) });
      return;
    }
    const summary = await importAllData(result.payload, 'replace');
    updatePreferences(result.payload.preferences);
    await refreshHistory();
    setMessage({
      kind: 'success',
      text: t('importSuccess', lang, {
        sessions: summary.sessions,
        streaks: summary.streaks,
        badges: summary.badges
      })
    });
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('settingsTitle', lang)}
      data-testid="preferences-modal"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2>{t('settingsTitle', lang)}</h2>
          <button ref={closeRef} type="button" className="ui-btn" onClick={onClose}>
            {t('close', lang)}
          </button>
        </div>

        <div className="pref-row">
          <span>{t('theme', lang)}</span>
          <select
            value={preferences.themeMode}
            onChange={(event) =>
              updatePreferences({ themeMode: event.target.value === 'dark' ? 'dark' : 'light' })
            }
            data-testid="pref-theme"
            aria-label={t('theme', lang)}
          >
            <option value="light">{t('light', lang)}</option>
            <option value="dark">{t('dark', lang)}</option>
          </select>
        </div>

        <div className="pref-row">
          <span>{t('prefLanguage', lang)}</span>
          <select
            value={preferences.translationLanguageMode}
            onChange={(event) =>
              updatePreferences({
                translationLanguageMode:
                  event.target.value === 'ar-en' ? 'ar-en' : 'ar-ms'
              })
            }
            data-testid="pref-language"
            aria-label={t('prefLanguage', lang)}
          >
            <option value="ar-ms">{t('prefLangMsOption', lang)}</option>
            <option value="ar-en">{t('prefLangEnOption', lang)}</option>
          </select>
        </div>

        <div className="pref-row">
          <span>{t('tp', lang)}</span>
          <div className="segmented" role="group" aria-label={t('tp', lang)}>
            <button
              type="button"
              aria-pressed={preferences.translationPosition === 'below'}
              onClick={() => updatePreferences({ translationPosition: 'below' })}
              data-testid="pref-position-below"
            >
              {t('pb', lang)}
            </button>
            <button
              type="button"
              aria-pressed={preferences.translationPosition === 'inline'}
              onClick={() => updatePreferences({ translationPosition: 'inline' })}
              data-testid="pref-position-inline"
            >
              {t('pi', lang)}
            </button>
          </div>
        </div>

        <label className="pref-row">
          <span>{t('prefRumi', lang)}</span>
          <input
            type="checkbox"
            checked={preferences.showRumi}
            onChange={(event) => updatePreferences({ showRumi: event.target.checked })}
            data-testid="pref-rumi"
          />
        </label>

        <div className="pref-row">
          <span>{t('prefFontSize', lang)}</span>
          <select
            value={preferences.arabicFontScale}
            onChange={(event) =>
              updatePreferences({
                arabicFontScale: event.target.value as 'sm' | 'md' | 'lg' | 'xl'
              })
            }
            data-testid="pref-font-size"
            aria-label={t('prefFontSize', lang)}
          >
            <option value="sm">{t('sizeSm', lang)}</option>
            <option value="md">{t('sizeMd', lang)}</option>
            <option value="lg">{t('sizeLg', lang)}</option>
            <option value="xl">{t('sizeXl', lang)}</option>
          </select>
        </div>

        <label className="pref-row">
          <span>{t('prefAutoAdvance', lang)}</span>
          <input
            type="checkbox"
            checked={preferences.autoAdvance}
            onChange={(event) => updatePreferences({ autoAdvance: event.target.checked })}
          />
        </label>

        <label className="pref-row">
          <span>{t('prefSound', lang)}</span>
          <input
            type="checkbox"
            checked={preferences.soundEnabled}
            onChange={(event) => updatePreferences({ soundEnabled: event.target.checked })}
          />
        </label>

        <label className="pref-row">
          <span>{t('prefHaptics', lang)}</span>
          <input
            type="checkbox"
            checked={preferences.hapticsEnabled}
            onChange={(event) => updatePreferences({ hapticsEnabled: event.target.checked })}
          />
        </label>

        <label className="pref-row">
          <span>{t('prefWakeLock', lang)}</span>
          <input
            type="checkbox"
            checked={preferences.wakeLockEnabled}
            onChange={(event) => updatePreferences({ wakeLockEnabled: event.target.checked })}
          />
        </label>

        <div className="pref-row">
          <span>{t('prefDayBoundary', lang)}</span>
          <select
            value={preferences.dayBoundaryMode}
            onChange={(event) =>
              updatePreferences({
                dayBoundaryMode:
                  event.target.value === 'midnight_0000' ? 'midnight_0000' : 'fajr_0430'
              })
            }
            aria-label={t('prefDayBoundary', lang)}
          >
            <option value="fajr_0430">{t('boundaryFajr', lang)}</option>
            <option value="midnight_0000">{t('boundaryMidnight', lang)}</option>
          </select>
        </div>

        <div className="pref-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <span>{t('prefBackup', lang)}</span>
          <p className="panel-sub" style={{ margin: '4px 0 8px' }}>
            {t('importHint', lang)}
          </p>
          <div className="counter-actions" style={{ justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="ui-btn"
              onClick={() => void handleExport()}
              data-testid="export-btn"
            >
              {t('exportBtn', lang)}
            </button>
            <button
              type="button"
              className="ui-btn"
              onClick={() => fileRef.current?.click()}
              data-testid="import-btn"
            >
              {t('importBtn', lang)}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void handleImportFile(event)}
              data-testid="import-file"
              className="sr-only"
              aria-label={t('importBtn', lang)}
            />
          </div>
          {message && (
            <div
              className={message.kind === 'error' ? 'error-banner' : 'success-banner'}
              role="status"
              data-testid="backup-message"
            >
              {message.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
