import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Browser } from '@capacitor/browser';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { App } from '@capacitor/app';
import type {
  AppVersionInfo,
  BackButtonContext,
  BackButtonHandle,
  ExportFileResult,
  PlatformBridge
} from './bridge';
import { registerAndroidBackButton } from './backButton';

const SLOT_COLORS: Record<'subuh' | 'asar', string> = {
  subuh: '#0F8B6D',
  asar: '#D96B27'
};

export class AndroidPlatformBridge implements PlatformBridge {
  readonly runtime = 'android' as const;
  readonly isNativeAndroid = true;

  async exportJsonBackup(
    filename: string,
    jsonText: string,
    dialogTitle: string
  ): Promise<ExportFileResult> {
    try {
      const written = await Filesystem.writeFile({
        path: filename,
        data: jsonText,
        directory: Directory.Cache,
        encoding: Encoding.UTF8
      });
      await Share.share({
        title: filename,
        text: 'NurMathurat Ceria Backup JSON',
        url: written.uri,
        dialogTitle
      });
      return {
        ok: true,
        filename,
        method: 'android-share-sheet',
        uri: written.uri
      };
    } catch (error) {
      return {
        ok: false,
        filename,
        method: 'android-share-sheet',
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  async hapticTap(intensity: 'light' | 'medium' | 'success'): Promise<void> {
    try {
      if (intensity === 'success') {
        await Haptics.notification({ type: NotificationType.Success });
      } else {
        await Haptics.impact({
          style: intensity === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light
        });
      }
    } catch {
      /* haptics unavailable */
    }
  }

  async setWakeLock(enabled: boolean): Promise<boolean> {
    try {
      if (enabled) {
        await KeepAwake.keepAwake();
        return true;
      }
      await KeepAwake.allowSleep();
      return false;
    } catch {
      return false;
    }
  }

  async openExternalUrl(url: string): Promise<void> {
    try {
      if (url.startsWith('mailto:')) {
        if (typeof window !== 'undefined') window.location.href = url;
        return;
      }
      await Browser.open({ url });
    } catch {
      /* browser unavailable */
    }
  }

  async syncStatusBar(themeMode: 'light' | 'dark', slot: 'subuh' | 'asar'): Promise<void> {
    try {
      const isDark = themeMode === 'dark';
      await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
      await StatusBar.setBackgroundColor({
        color: isDark ? '#0B211C' : SLOT_COLORS[slot]
      });
    } catch {
      /* status bar unavailable */
    }
  }

  async hideSplashScreen(): Promise<void> {
    try {
      await SplashScreen.hide();
    } catch {
      /* splash unavailable */
    }
  }

  async registerBackButton(ctx: BackButtonContext): Promise<BackButtonHandle> {
    return registerAndroidBackButton(ctx);
  }

  async getVersionInfo(): Promise<AppVersionInfo> {
    const version =
      typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
    try {
      const info = await App.getInfo();
      return {
        appVersion: version,
        buildTarget: 'android',
        nativeBuild: typeof info.build === 'string' ? info.build : undefined
      };
    } catch {
      return { appVersion: version, buildTarget: 'android' };
    }
  }
}
