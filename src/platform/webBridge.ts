import type {
  AppVersionInfo,
  BackButtonContext,
  BackButtonHandle,
  ExportFileResult,
  PlatformBridge
} from './bridge';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export class WebPlatformBridge implements PlatformBridge {
  readonly runtime = 'web' as const;
  readonly isNativeAndroid = false;

  private sentinel: WakeLockSentinelLike | null = null;

  async exportJsonBackup(
    filename: string,
    jsonText: string,
    _dialogTitle: string
  ): Promise<ExportFileResult> {
    try {
      if (typeof document === 'undefined' || typeof URL === 'undefined') {
        return { ok: false, filename, method: 'browser-download', error: 'no-dom' };
      }
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      return { ok: true, filename, method: 'browser-download' };
    } catch (error) {
      return {
        ok: false,
        filename,
        method: 'browser-download',
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  async hapticTap(intensity: 'light' | 'medium' | 'success'): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        const pattern =
          intensity === 'success' ? [18, 40, 24] : intensity === 'medium' ? [28] : [15];
        navigator.vibrate(pattern);
      }
    } catch {
      /* haptics unavailable */
    }
  }

  async setWakeLock(enabled: boolean): Promise<boolean> {
    try {
      if (!enabled) {
        if (this.sentinel) {
          await this.sentinel.release();
          this.sentinel = null;
        }
        return false;
      }
      const nav = navigator as Navigator & {
        wakeLock?: { request: (t: string) => Promise<WakeLockSentinelLike> };
      };
      if (typeof nav.wakeLock?.request !== 'function') return false;
      this.sentinel = await nav.wakeLock.request('screen');
      return true;
    } catch {
      this.sentinel = null;
      return false;
    }
  }

  async openExternalUrl(url: string): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    } catch {
      /* navigation unavailable */
    }
  }

  async syncStatusBar(_themeMode: 'light' | 'dark', _slot: 'subuh' | 'asar'): Promise<void> {
    /* status bar is browser/OS managed on web */
  }

  async hideSplashScreen(): Promise<void> {
    /* no native splash on web */
  }

  async registerBackButton(_ctx: BackButtonContext): Promise<BackButtonHandle> {
    return { remove: async () => {} };
  }

  async getVersionInfo(): Promise<AppVersionInfo> {
    return {
      appVersion: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0',
      buildTarget: 'web'
    };
  }
}
