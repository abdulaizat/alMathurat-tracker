import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { WiridDrawer } from '../Recitation/WiridDrawer';
import { createEmptySession, reduceSession } from '../../engine/recitationEngine';
import { getItemsForMode } from '../../data/datasetLoader';

const items = getItemsForMode('sughra');

describe('WiridDrawer', () => {
  it('shows live counts and switches active item in both languages', () => {
    const onSelect = vi.fn();
    let session = createEmptySession('2026-12-30', 'subuh', 'sughra');
    const target = items.find((item) => item.id === 'alm-18-pujian-mulk')!;
    session = reduceSession(session, { type: 'TAP', itemId: target.id, timestamp: 1 }, items);
    session = reduceSession(session, { type: 'TAP', itemId: target.id, timestamp: 200 }, items);

    const { rerender } = render(
      <WiridDrawer
        items={items}
        session={session}
        activeItemId={target.id}
        lang="ar-ms"
        onSelect={onSelect}
      />
    );
    const msButton = screen
      .getAllByRole('button')
      .find((button) => button.textContent?.includes(target.titleMalay));
    expect(msButton?.textContent).toContain('2/3');
    fireEvent.click(msButton!);
    expect(onSelect).toHaveBeenCalledWith(target.id);

    rerender(
      <WiridDrawer
        items={items}
        session={session}
        activeItemId={target.id}
        lang="ar-en"
        onSelect={onSelect}
      />
    );
    expect(
      screen.getAllByRole('button').some((button) => button.textContent?.includes(target.titleEnglish))
    ).toBe(true);
    expect(screen.getByText('Wirid List')).toBeInTheDocument();
  });
});
