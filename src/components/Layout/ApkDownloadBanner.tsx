import { useEffect, useState, type ReactNode } from 'react';
import type { TranslationLanguageMode } from '../../types/mathurat';
import { ta } from '../../i18n/apkStrings';
import { getPlatformBridge, type ApkReleaseMetadata } from '../../platform/bridge';
import { DEFAULT_APK_RELEASE } from '../../data/apkRelease';

interface Props {
  lang: TranslationLanguageMode;
}

function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Web-only download + sideload + migration guide. Hidden inside the Android APK. */
export function ApkDownloadBanner({ lang }: Props): ReactNode {
  const [meta, setMeta] = useState<ApkReleaseMetadata>(DEFAULT_APK_RELEASE);
  const isAndroid = getPlatformBridge().isNativeAndroid;

  useEffect(() => {
    if (isAndroid) return;
    if (import.meta.env.MODE === 'test') return;
    if (typeof fetch !== 'function' || typeof window === 'undefined') return;
    let cancelled = false;
    try {
      const url = `${import.meta.env.BASE_URL}apk-release.json`;
      void fetch(url)
        .then((response) => (response.ok ? response.json() : null))
        .then((data: unknown) => {
          if (!cancelled && data && typeof data === 'object') {
            setMeta({ ...DEFAULT_APK_RELEASE, ...(data as Partial<ApkReleaseMetadata>) });
          }
        })
        .catch(() => {
          /* keep fallback metadata */
        });
    } catch {
      /* keep fallback metadata */
    }
    return () => {
      cancelled = true;
    };
  }, [isAndroid]);

  if (isAndroid) return null;

  return (
    <section
      className="panel apk-banner"
      aria-label={ta('title', lang)}
      data-testid="apk-download-banner"
    >
      <h2>{ta('title', lang)}</h2>
      <p className="panel-sub">{ta('body', lang)}</p>
      <div className="counter-actions" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
        <a
          className="ui-btn ui-btn-primary"
          href={meta.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="apk-download-link"
        >
          {ta('downloadBtn', lang)}
        </a>
        <a
          className="ui-btn"
          href={meta.checksumUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="apk-checksum-link"
        >
          {ta('checksumLink', lang)}
        </a>
        <a
          className="ui-btn"
          href={meta.releaseNotesUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub Releases
        </a>
      </div>
      <p className="panel-sub" style={{ marginBottom: 4 }}>
        <strong>{ta('version', lang)}:</strong> {meta.versionName} ({meta.versionCode}) ·{' '}
        <strong>{ta('size', lang)}:</strong> {formatSize(meta.sizeBytes)} ·{' '}
        <strong>Android {meta.minSdk}+</strong>
      </p>
      <p className="apk-hash" data-testid="apk-sha256">
        <strong>{ta('checksum', lang)}:</strong> <code>{meta.sha256}</code>
      </p>
      <p className="panel-sub">{ta('checksumNote', lang)}</p>

      <h3>{ta('sideloadTitle', lang)}</h3>
      <ol className="apk-steps">
        <li>{ta('step1', lang)}</li>
        <li>{ta('step2', lang)}</li>
        <li>{ta('step3', lang)}</li>
        <li>{ta('step4', lang)}</li>
      </ol>

      <h3>{ta('migrationTitle', lang)}</h3>
      <ol className="apk-steps">
        <li>{ta('migrate1', lang)}</li>
        <li>{ta('migrate2', lang)}</li>
        <li>{ta('migrate3', lang)}</li>
      </ol>
    </section>
  );
}
