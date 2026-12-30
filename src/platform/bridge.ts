/** Thin platform abstraction layer. UI components never import Capacitor directly. */
import { Capacitor } from '@capacitor/core';
import { AndroidPlatformBridge } from './androidBridge';
import { WebPlatformBridge } from './webBridge';

export type PlatformRuntime = 'web' | 'android';

export interface ExportFileResult {
  ok: boolean;
  filename: string;
  method: 'browser-download' | 'android-share-sheet';
  uri?: string;
  error?: string;
}

export interface AppVersionInfo {
  appVersion: string;
  buildTarget: PlatformRuntime;
  nativeBuild?: string;
  androidSdkInt?: number;
}

export interface BackButtonContext {
  hasOpenModal: () => boolean;
  closeTopModal: () => void;
  getCurrentView: () => 'tracker' | 'progress' | 'guide';
  navigateToTracker: () => void;
  showExitToast: () => void;
}

export interface BackButtonHandle {
  remove: () => Promise<void>;
}

export interface PlatformBridge {
  readonly runtime: PlatformRuntime;
  readonly isNativeAndroid: boolean;

  /** Export JSON backup via browser download (Web) or Filesystem + Share (Android). */
  exportJsonBackup(filename: string, jsonText: string, dialogTitle: string): Promise<ExportFileResult>;

  /** Trigger tactile feedback via navigator.vibrate (Web) or @capacitor/haptics (Android). */
  hapticTap(intensity: 'light' | 'medium' | 'success'): Promise<void>;

  /** Keep screen awake via navigator.wakeLock (Web) or @capacitor-community/keep-awake (Android). */
  setWakeLock(enabled: boolean): Promise<boolean>;

  /** Open external links via window.open (Web) or @capacitor/browser Custom Tabs (Android). */
  openExternalUrl(url: string): Promise<void>;

  /** Sync Android status bar color & icon contrast with active Subuh/Asar + Light/Dark theme. */
  syncStatusBar(themeMode: 'light' | 'dark', slot: 'subuh' | 'asar'): Promise<void>;

  /** Hide Android native splash screen once React hydration finishes. */
  hideSplashScreen(): Promise<void>;

  /** Register deterministic Android hardware Back button state machine. */
  registerBackButton(ctx: BackButtonContext): Promise<BackButtonHandle>;

  /** Return runtime diagnostics metadata for support & bug reports. */
  getVersionInfo(): Promise<AppVersionInfo>;
}

export interface ApkReleaseMetadata {
  app: 'nurmathurat-ceria';
  applicationId: 'io.github.abdulaizat.almathurat';
  versionName: string;
  versionCode: number;
  filename: 'alMathurat-tracker_v1.apk';
  releaseDateIso: string;
  minSdk: number;
  targetSdk: number;
  sizeBytes: number;
  sha256: string;
  downloadUrl: string;
  checksumUrl: string;
  releaseNotesUrl: string;
}

export function appVersion(): string {
  return typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
}

export function buildTarget(): PlatformRuntime {
  return typeof __BUILD_TARGET__ !== 'undefined' && __BUILD_TARGET__ === 'android'
    ? 'android'
    : 'web';
}

let overrideBridge: PlatformBridge | null = null;

/** Test seam: force a bridge instance (pass null to clear). */
export function setPlatformBridgeForTests(bridge: PlatformBridge | null): void {
  overrideBridge = bridge;
}

/** Resolve the active platform bridge lazily. */
export function getPlatformBridge(): PlatformBridge {
  if (overrideBridge) return overrideBridge;
  let native = buildTarget() === 'android';
  try {
    if (!native && Capacitor.isNativePlatform()) {
      native = Capacitor.getPlatform() === 'android';
    }
  } catch {
    /* ignore */
  }
  overrideBridge = native ? new AndroidPlatformBridge() : new WebPlatformBridge();
  return overrideBridge;
}
