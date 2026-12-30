import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TactileCounter } from '../Recitation/TactileCounter';

function setup(overrides: Partial<Parameters<typeof TactileCounter>[0]> = {}) {
  const props = {
    count: 1,
    target: 3,
    title: 'Doa',
    lang: 'ar-ms' as const,
    onTap: vi.fn(),
    onUndo: vi.fn(),
    onResetItem: vi.fn(),
    onResetSession: vi.fn(),
    onPrev: vi.fn(),
    onNext: vi.fn(),
    ...overrides
  };
  render(<TactileCounter {...props} />);
  return props;
}

describe('TactileCounter', () => {
  it('shows count/target and calls onTap and onUndo', () => {
    const props = setup();
    expect(screen.getByTestId('counter-count').textContent).toBe('1');
    fireEvent.click(screen.getByTestId('counter-button'));
    expect(props.onTap).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('undo-btn'));
    expect(props.onUndo).toHaveBeenCalledTimes(1);
  });

  it('disables counter when target reached and labels Done', () => {
    setup({ count: 3, target: 3 });
    expect(screen.getByTestId('counter-button')).toBeDisabled();
    expect(screen.getByTestId('counter-button').textContent).toContain('Selesai');
  });

  it('requires 2-step confirmation for reset item and reset session', () => {
    const props = setup();
    fireEvent.click(screen.getByTestId('reset-item-btn'));
    expect(props.onResetItem).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('reset-item-btn'));
    expect(props.onResetItem).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('reset-session-btn'));
    expect(props.onResetSession).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('reset-session-btn'));
    expect(props.onResetSession).toHaveBeenCalledTimes(1);
  });

  it('renders localized labels in English mode', () => {
    setup({ lang: 'ar-en' });
    expect(screen.getByTestId('undo-btn').textContent).toContain('Undo');
    expect(screen.getByTestId('next-btn').textContent).toContain('Next');
  });
});
