import type { ApkReleaseMetadata } from '../platform/bridge';

/** Static fallback metadata for the web-only APK download banner. */
export const DEFAULT_APK_RELEASE: ApkReleaseMetadata = {
  app: 'nurmathurat-ceria',
  applicationId: 'io.github.abdulaizat.almathurat',
  versionName: '1.0.0',
  versionCode: 1,
  filename: 'alMathurat-tracker_v1.apk',
  releaseDateIso: '2026-12-30T10:55:09Z',
  minSdk: 24,
  targetSdk: 35,
  sizeBytes: 2650037,
  sha256: '084effbfe77314ff2cce6a0e2ad23ce3284ecd925e34e3d96c7575ef9f0a1d94',
  downloadUrl:
    'https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk',
  checksumUrl:
    'https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk.sha256',
  releaseNotesUrl: 'https://github.com/abdulaizat/alMathurat-tracker/releases/tag/v1.0.0'
};
