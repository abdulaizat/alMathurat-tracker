import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  writeFile: vi.fn(),
  share: vi.fn(),
  impact: vi.fn(),
  notification: vi.fn(),
  browserOpen: vi.fn(),
  setStyle: vi.fn(),
  setBackgroundColor: vi.fn(),
  splashHide: vi.fn(),
  keepAwake: vi.fn(),
  allowSleep: vi.fn(),
  exitApp: vi.fn(),
  addListener: vi.fn(),
  getInfo: vi.fn()
}));

vi.mock('@capacitor/filesystem', () => ({
  Filesystem: { writeFile: mocks.writeFile },
  Directory: { Cache: 'CACHE' },
  Encoding: { UTF8: 'utf8' }
}));
vi.mock('@capacitor/share', () => ({ Share: { share: mocks.share } }));
vi.mock('@capacitor/haptics', () => ({
  Haptics: { impact: mocks.impact, notification: mocks.notification },
  ImpactStyle: { Light: 'LIGHT', Medium: 'MEDIUM', Heavy: 'HEAVY' },
  NotificationType: { Success: 'SUCCESS' }
}));
vi.mock('@capacitor/browser', () => ({ Browser: { open: mocks.browserOpen } }));
vi.mock('@capacitor/status-bar', () => ({
  StatusBar: { setStyle: mocks.setStyle, setBackgroundColor: mocks.setBackgroundColor },
  Style: { Dark: 'DARK', Light: 'LIGHT' }
}));
vi.mock('@capacitor/splash-screen', () => ({ SplashScreen: { hide: mocks.splashHide } }));
vi.mock('@capacitor-community/keep-awake', () => ({
  KeepAwake: { keepAwake: mocks.keepAwake, allowSleep: mocks.allowSleep }
}));
vi.mock('@capacitor/app', () => ({
  App: { exitApp: mocks.exitApp, addListener: mocks.addListener, getInfo: mocks.getInfo }
}));

import { AndroidPlatformBridge } from '../androidBridge';

describe('AndroidPlatformBridge (PoC-3)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.writeFile.mockResolvedValue({
      uri: 'file:///cache/nurmathurat-backup-2026-12-30.json'
    });
    mocks.share.mockResolvedValue(undefined);
    mocks.getInfo.mockResolvedValue({ build: '1', version: '1.0.0' });
    mocks.addListener.mockResolvedValue({ remove: vi.fn().mockResolvedValue(undefined) });
  });

  it('exports JSON via Filesystem Cache + Share sheet with UTF-8 payload', async () => {
    const bridge = new AndroidPlatformBridge();
    const filename = 'nurmathurat-backup-2026-12-30.json';
    const jsonText = JSON.stringify({
      app: 'nurmathurat-ceria',
      schemaVersion: 2,
      note: 'بِسْمِ اللَّهِ'
    });

    const result = await bridge.exportJsonBackup(filename, jsonText, 'Save or Share Backup');

    expect(mocks.writeFile).toHaveBeenCalledWith(
      expect.objectContaining({
        path: filename,
        data: jsonText,
        directory: 'CACHE',
        encoding: 'utf8'
      })
    );
    expect(mocks.share).toHaveBeenCalledWith(
      expect.objectContaining({
        title: filename,
        url: 'file:///cache/nurmathurat-backup-2026-12-30.json',
        dialogTitle: 'Save or Share Backup'
      })
    );
    expect(result).toEqual({
      ok: true,
      filename,
      method: 'android-share-sheet',
      uri: 'file:///cache/nurmathurat-backup-2026-12-30.json'
    });
  });

  it('returns ok:false when write or share fails', async () => {
    mocks.writeFile.mockRejectedValueOnce(new Error('disk full'));
    const bridge = new AndroidPlatformBridge();
    const result = await bridge.exportJsonBackup('a.json', '{}', 'Save');
    expect(result.ok).toBe(false);
    expect(result.error).toContain('disk full');
    expect(mocks.share).not.toHaveBeenCalled();
  });

  it('maps haptic intensity to Haptics impact/notification calls', async () => {
    const bridge = new AndroidPlatformBridge();
    await bridge.hapticTap('light');
    expect(mocks.impact).toHaveBeenCalledWith({ style: 'LIGHT' });
    await bridge.hapticTap('medium');
    expect(mocks.impact).toHaveBeenCalledWith({ style: 'MEDIUM' });
    await bridge.hapticTap('success');
    expect(mocks.notification).toHaveBeenCalledWith({ type: 'SUCCESS' });
  });

  it('delegates wake lock to KeepAwake keepAwake/allowSleep', async () => {
    const bridge = new AndroidPlatformBridge();
    expect(await bridge.setWakeLock(true)).toBe(true);
    expect(mocks.keepAwake).toHaveBeenCalled();
    expect(await bridge.setWakeLock(false)).toBe(false);
    expect(mocks.allowSleep).toHaveBeenCalled();
  });

  it('opens external URLs with Browser.open and syncs status bar + splash', async () => {
    const bridge = new AndroidPlatformBridge();
    await bridge.openExternalUrl('https://tanzil.net');
    expect(mocks.browserOpen).toHaveBeenCalledWith({ url: 'https://tanzil.net' });

    await bridge.syncStatusBar('dark', 'subuh');
    expect(mocks.setStyle).toHaveBeenCalledWith({ style: 'DARK' });
    expect(mocks.setBackgroundColor).toHaveBeenCalledWith({ color: '#0B211C' });

    await bridge.syncStatusBar('light', 'asar');
    expect(mocks.setStyle).toHaveBeenCalledWith({ style: 'LIGHT' });
    expect(mocks.setBackgroundColor).toHaveBeenCalledWith({ color: '#D96B27' });

    await bridge.hideSplashScreen();
    expect(mocks.splashHide).toHaveBeenCalled();
  });

  it('reports app version and android runtime info', async () => {
    const bridge = new AndroidPlatformBridge();
    const info = await bridge.getVersionInfo();
    expect(info.appVersion).toBe('1.0.0');
    expect(info.buildTarget).toBe('android');
    expect(info.nativeBuild).toBe('1');
  });
});
