import type { ApkReleaseMetadata } from '../platform/bridge';

/** Static fallback metadata for the web-only APK download banner. */
export const DEFAULT_APK_RELEASE: ApkReleaseMetadata = {
  app: 'nurmathurat-ceria',
  applicationId: 'io.github.abdulaizat.almathurat',
  versionName: '1.0.0',
  versionCode: 1,
  filename: 'alMathurat-tracker_v1.apk',
  releaseDateIso: '2026-12-30T10:00:00Z',
  minSdk: 24,
  targetSdk: 35,
  sizeBytes: 0,
  sha256: 'PENDING_RELEASE_CHECKSUM',
  downloadUrl:
    'https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk',
  checksumUrl:
    'https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk.sha256',
  releaseNotesUrl: 'https://github.com/abdulaizat/alMathurat-tracker/releases/tag/v1.0.0'
};
