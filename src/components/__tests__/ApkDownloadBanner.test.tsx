import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ApkDownloadBanner } from '../Layout/ApkDownloadBanner';
import { setPlatformBridgeForTests, type PlatformBridge } from '../../platform/bridge';

const androidStub: PlatformBridge = {
  runtime: 'android',
  isNativeAndroid: true,
  exportJsonBackup: vi.fn(),
  hapticTap: vi.fn(),
  setWakeLock: vi.fn(),
  openExternalUrl: vi.fn(),
  syncStatusBar: vi.fn(),
  hideSplashScreen: vi.fn(),
  registerBackButton: vi.fn(),
  getVersionInfo: vi.fn()
};

describe('ApkDownloadBanner (FR-019 / FR-022)', () => {
  afterEach(() => {
    setPlatformBridgeForTests(null);
  });

  it('renders download, checksum, sideload and migration guidance on Web (BM)', () => {
    setPlatformBridgeForTests(null);
    render(<ApkDownloadBanner lang="ar-ms" />);
    expect(screen.getByTestId('apk-download-banner')).toBeInTheDocument();
    expect(screen.getByTestId('apk-download-link')).toHaveAttribute(
      'href',
      'https://github.com/abdulaizat/alMathurat-tracker/releases/download/v1.0.0/alMathurat-tracker_v1.apk'
    );
    expect(screen.getByText(/Cara Pasang \(Sideload\)/)).toBeInTheDocument();
    expect(screen.getByText(/Pindah Data dari WebApp ke APK/)).toBeInTheDocument();
  });

  it('renders English copy for ar-en', () => {
    setPlatformBridgeForTests(null);
    render(<ApkDownloadBanner lang="ar-en" />);
    expect(screen.getByText(/Download Android App \(\.apk\)/)).toBeInTheDocument();
    expect(screen.getByText(/How to Install \(Sideload\)/)).toBeInTheDocument();
  });

  it('returns null inside the Android APK', () => {
    setPlatformBridgeForTests(androidStub);
    const { container } = render(<ApkDownloadBanner lang="ar-ms" />);
    expect(container).toBeEmptyDOMElement();
  });
});
