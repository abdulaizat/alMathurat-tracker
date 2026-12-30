import { describe, expect, it, vi } from 'vitest';
import { BackButtonStateMachine } from '../backButton';
import type { BackButtonContext } from '../bridge';

function createContext(): BackButtonContext {
  return {
    hasOpenModal: vi.fn().mockReturnValue(false),
    closeTopModal: vi.fn(),
    getCurrentView: vi.fn().mockReturnValue('tracker'),
    navigateToTracker: vi.fn(),
    showExitToast: vi.fn()
  };
}

describe('BackButtonStateMachine (PoC-4)', () => {
  it('1) closes an open modal and never navigates or exits', async () => {
    const ctx = createContext();
    vi.mocked(ctx.hasOpenModal).mockReturnValue(true);
    const exitApp = vi.fn().mockResolvedValue(undefined);
    const machine = new BackButtonStateMachine({ ctx, exitApp, now: () => 1000 });

    await expect(machine.handleBack()).resolves.toBe('closed-modal');
    expect(ctx.closeTopModal).toHaveBeenCalledTimes(1);
    expect(ctx.navigateToTracker).not.toHaveBeenCalled();
    expect(ctx.showExitToast).not.toHaveBeenCalled();
    expect(exitApp).not.toHaveBeenCalled();
  });

  it('2) returns from a sub-route (#/progress, #/guide) back to #/', async () => {
    const ctx = createContext();
    vi.mocked(ctx.getCurrentView).mockReturnValue('progress');
    const exitApp = vi.fn().mockResolvedValue(undefined);
    const machine = new BackButtonStateMachine({ ctx, exitApp, now: () => 1000 });

    await expect(machine.handleBack()).resolves.toBe('navigated-root');
    expect(ctx.navigateToTracker).toHaveBeenCalledTimes(1);
    expect(ctx.showExitToast).not.toHaveBeenCalled();
    expect(exitApp).not.toHaveBeenCalled();
  });

  it('3) first press on #/ shows the exit toast and arms the 2000 ms window', async () => {
    const ctx = createContext();
    const exitApp = vi.fn().mockResolvedValue(undefined);
    const machine = new BackButtonStateMachine({ ctx, exitApp, now: () => 1000 });

    await expect(machine.handleBack()).resolves.toBe('armed-exit');
    expect(ctx.showExitToast).toHaveBeenCalledTimes(1);
    expect(exitApp).not.toHaveBeenCalled();
  });

  it('4) second press within 2000 ms calls App.exitApp()', async () => {
    const ctx = createContext();
    const exitApp = vi.fn().mockResolvedValue(undefined);
    let now = 1000;
    const machine = new BackButtonStateMachine({ ctx, exitApp, now: () => now });

    await expect(machine.handleBack()).resolves.toBe('armed-exit');
    now = 2500;
    await expect(machine.handleBack()).resolves.toBe('exited');
    expect(exitApp).toHaveBeenCalledTimes(1);
  });

  it('re-arms instead of exiting when the second press arrives after 2000 ms', async () => {
    const ctx = createContext();
    const exitApp = vi.fn().mockResolvedValue(undefined);
    let now = 1000;
    const machine = new BackButtonStateMachine({ ctx, exitApp, now: () => now });

    await expect(machine.handleBack()).resolves.toBe('armed-exit');
    now = 3001;
    await expect(machine.handleBack()).resolves.toBe('armed-exit');
    expect(exitApp).not.toHaveBeenCalled();
    expect(ctx.showExitToast).toHaveBeenCalledTimes(2);
  });
});
