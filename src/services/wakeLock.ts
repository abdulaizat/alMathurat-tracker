import { getPlatformBridge } from '../platform/bridge';

/** Screen Wake Lock wrapper (Web) delegating to the platform bridge (Android KeepAwake). */
export class WakeLockService {
  private desired = false;
  private held = false;
  private visibilityHandler: (() => void) | null = null;

  async acquire(): Promise<boolean> {
    this.desired = true;
    if (!this.visibilityHandler && typeof document !== 'undefined') {
      this.visibilityHandler = () => {
        if (this.desired && document.visibilityState === 'visible') {
          void this.acquire();
        }
      };
      document.addEventListener('visibilitychange', this.visibilityHandler);
    }
    try {
      this.held = await getPlatformBridge().setWakeLock(true);
    } catch {
      this.held = false;
    }
    return this.held;
  }

  async release(): Promise<void> {
    this.desired = false;
    try {
      if (this.visibilityHandler && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', this.visibilityHandler);
        this.visibilityHandler = null;
      }
      await getPlatformBridge().setWakeLock(false);
    } catch {
      /* ignore */
    }
    this.held = false;
  }

  isHeld(): boolean {
    return this.held;
  }
}

export const wakeLock = new WakeLockService();
