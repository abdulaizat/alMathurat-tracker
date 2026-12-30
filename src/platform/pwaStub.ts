/** No-op replacement for virtual:pwa-register inside the Android APK build. */
export function registerSW(_options?: unknown): () => void {
  return () => {};
}
