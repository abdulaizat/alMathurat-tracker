import type { TranslationLanguageMode, UiLocale } from '../types/mathurat';

/** Bilingual strings for the web-only APK download / sideload / migration card. */
export const APK_STRINGS: Record<UiLocale, Record<string, string>> = {
  ms: {
    title: 'Muat Turun Aplikasi Android (.apk)',
    body: 'Pasang NurMathurat Ceria sebagai aplikasi Android untuk bacaan luar talian penuh.',
    downloadBtn: 'Muat Turun alMathurat-tracker_v1.apk',
    checksum: 'SHA-256',
    size: 'Saiz',
    version: 'Versi',
    sideloadTitle: 'Cara Pasang (Sideload)',
    step1: '1. Muat turun fail APK di atas.',
    step2:
      '2. Buka fail di Aplikasi Fail. Jika diminta, benarkan "Install unknown apps" untuk pelayar anda.',
    step3:
      '3. Jika Google Play Protect menunjukkan "Unrecognized app developer", tekan More details -> Install anyway.',
    step4:
      '4. Tekan Install -> Open. Aplikasi NurMathurat Ceria akan muncul di skrin utama.',
    migrationTitle: 'Pindah Data dari WebApp ke APK',
    migrate1: '1. Di laman web ini, buka Tetapan -> Eksport JSON untuk simpan fail sandaran.',
    migrate2: '2. Buka aplikasi APK -> Tetapan -> Import JSON.',
    migrate3: '3. Pilih fail sandaran tadi. Sesi, istiqamah dan lencana akan dipulihkan.',
    checksumNote:
      'Semak SHA-256 fail APK sebelum memasang untuk memastikan fail tidak diubah.',
    checksumLink: 'Fail checksum (.sha256)',
    exitToast: 'Tekan sekali lagi untuk keluar',
    exportDialogTitle: 'Simpan atau Kongsi Sandaran',
    exportFailed: 'Eksport gagal. Sila cuba lagi.'
  },
  en: {
    title: 'Download Android App (.apk)',
    body: 'Install NurMathurat Ceria as an Android app for fully offline recitation.',
    downloadBtn: 'Download alMathurat-tracker_v1.apk',
    checksum: 'SHA-256',
    size: 'Size',
    version: 'Version',
    sideloadTitle: 'How to Install (Sideload)',
    step1: '1. Download the APK file above.',
    step2:
      '2. Open the file in Files. If asked, allow "Install unknown apps" for your browser.',
    step3:
      '3. If Google Play Protect shows "Unrecognized app developer", tap More details -> Install anyway.',
    step4: '4. Tap Install -> Open. NurMathurat Ceria appears on your home screen.',
    migrationTitle: 'Move Data from WebApp to APK',
    migrate1: '1. On this website, open Settings -> Export JSON to save a backup file.',
    migrate2: '2. Open the APK app -> Settings -> Import JSON.',
    migrate3: '3. Pick the backup file. Sessions, streaks and badges are restored.',
    checksumNote: 'Verify the APK SHA-256 before installing to confirm the file is unchanged.',
    checksumLink: 'Checksum file (.sha256)',
    exitToast: 'Press back again to exit',
    exportDialogTitle: 'Save or Share Backup',
    exportFailed: 'Export failed. Please try again.'
  }
};

export function ta(key: keyof (typeof APK_STRINGS)['ms'], lang: TranslationLanguageMode): string {
  const locale: UiLocale = lang === 'ar-en' ? 'en' : 'ms';
  return APK_STRINGS[locale][key];
}
