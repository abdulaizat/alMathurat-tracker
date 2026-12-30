/** Screen Wake Lock API wrapper with visibility re-acquire. */
export interface WakeLockSentinelLike {
  release: () => Promise<void>;
  addEventListener?: (type: string, listener: () => void) => void;
}

export class WakeLockService {
  private sentinel: WakeLockSentinelLike | null = null;
  private desired = false;
  private visibilityHandler: (() => void) | null = null;

  private isSupported(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      'wakeLock' in navigator &&
      typeof (navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<WakeLockSentinelLike> } }).wakeLock?.request === 'function'
    );
  }

  async acquire(): Promise<boolean> {
    this.desired = true;
    if (!this.isSupported()) return false;
    try {
      if (!this.visibilityHandler && typeof document !== 'undefined') {
        this.visibilityHandler = () => {
          if (this.desired && document.visibilityState === 'visible') {
            void this.acquire();
          }
        };
        document.addEventListener('visibilitychange', this.visibilityHandler);
      }
      const nav = navigator as Navigator & {
        wakeLock: { request: (t: string) => Promise<WakeLockSentinelLike> };
      };
      this.sentinel = await nav.wakeLock.request('screen');
      return true;
    } catch {
      this.sentinel = null;
      return false;
    }
  }

  async release(): Promise<void> {
    this.desired = false;
    try {
      if (this.visibilityHandler && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', this.visibilityHandler);
        this.visibilityHandler = null;
      }
      if (this.sentinel) {
        await this.sentinel.release();
      }
    } catch {
      /* ignore */
    }
    this.sentinel = null;
  }

  isHeld(): boolean {
    return this.sentinel !== null;
  }
}

export const wakeLock = new WakeLockService();
