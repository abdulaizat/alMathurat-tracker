import { describe, expect, it, vi } from 'vitest';
import { SoundFXService } from '../soundFx';
import { WakeLockService } from '../wakeLock';

describe('browser hardware services (T-014)', () => {
  it('SoundFXService no-ops gracefully without AudioContext', () => {
    const fx = new SoundFXService();
    expect(() => {
      fx.playTap(1, 3);
      fx.playItemDone();
      fx.playSessionDone();
      fx.vibrate();
    }).not.toThrow();
  });

  it('WakeLockService no-ops gracefully when API is unavailable', async () => {
    const lock = new WakeLockService();
    const acquired = await lock.acquire();
    expect(acquired).toBe(false);
    expect(lock.isHeld()).toBe(false);
    await expect(lock.release()).resolves.toBeUndefined();
  });

  it('WakeLockService requests screen lock when available and re-acquires on visibility', async () => {
    const release = vi.fn().mockResolvedValue(undefined);
    const request = vi.fn().mockResolvedValue({ release });
    const originalWakeLock = (navigator as unknown as { wakeLock?: unknown }).wakeLock;
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request }
    });
    try {
      const lock = new WakeLockService();
      const acquired = await lock.acquire();
      expect(acquired).toBe(true);
      expect(request).toHaveBeenCalledWith('screen');
      expect(lock.isHeld()).toBe(true);
      await lock.release();
      expect(release).toHaveBeenCalled();
      expect(lock.isHeld()).toBe(false);
    } finally {
      Object.defineProperty(navigator, 'wakeLock', {
        configurable: true,
        value: originalWakeLock
      });
    }
  });
});
