import { App } from '@capacitor/app';
import type { BackButtonContext, BackButtonHandle } from './bridge';

export const EXIT_ARM_WINDOW_MS = 2000;

export type BackButtonResult = 'closed-modal' | 'navigated-root' | 'armed-exit' | 'exited';

export interface BackButtonMachineOptions {
  ctx: BackButtonContext;
  exitApp: () => Promise<void>;
  now?: () => number;
  armWindowMs?: number;
}

/**
 * Deterministic 4-level Android hardware Back button state machine:
 * 1) close open modal, 2) return from sub-route to #/, 3) arm 2000 ms exit toast,
 * 4) second press within the armed window exits the app.
 */
export class BackButtonStateMachine {
  private readonly ctx: BackButtonContext;
  private readonly exitApp: () => Promise<void>;
  private readonly now: () => number;
  private readonly armWindowMs: number;
  private armedUntil = 0;

  constructor(options: BackButtonMachineOptions) {
    this.ctx = options.ctx;
    this.exitApp = options.exitApp;
    this.now = options.now ?? (() => Date.now());
    this.armWindowMs = options.armWindowMs ?? EXIT_ARM_WINDOW_MS;
  }

  async handleBack(): Promise<BackButtonResult> {
    if (this.ctx.hasOpenModal()) {
      this.ctx.closeTopModal();
      return 'closed-modal';
    }
    if (this.ctx.getCurrentView() !== 'tracker') {
      this.ctx.navigateToTracker();
      return 'navigated-root';
    }
    const now = this.now();
    if (this.armedUntil !== 0 && now <= this.armedUntil) {
      this.armedUntil = 0;
      await this.exitApp();
      return 'exited';
    }
    this.armedUntil = now + this.armWindowMs;
    this.ctx.showExitToast();
    return 'armed-exit';
  }
}

export function registerAndroidBackButton(
  ctx: BackButtonContext,
  options?: { now?: () => number; armWindowMs?: number }
): BackButtonHandle {
  const machine = new BackButtonStateMachine({
    ctx,
    exitApp: () => App.exitApp(),
    now: options?.now,
    armWindowMs: options?.armWindowMs
  });
  const listenerPromise = App.addListener('backButton', () => {
    void machine.handleBack();
  });
  return {
    remove: async () => {
      const listener = await listenerPromise;
      await listener.remove();
    }
  };
}
