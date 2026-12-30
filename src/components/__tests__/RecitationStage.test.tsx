import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { TrackerProvider } from '../../context/TrackerContext';
import { RecitationStage } from '../Recitation/RecitationStage';
import { CelebrationModal } from '../Progress/CelebrationModal';
import { clearAllData, setStorageAdapter } from '../../storage/repository';
import { createIDBAdapter, resetDBConnection, DEFAULT_PREFERENCES } from '../../storage/db';
import { getItemsForMode } from '../../data/datasetLoader';

describe('RecitationStage', () => {
  beforeEach(async () => {
    await resetDBConnection();
    setStorageAdapter(createIDBAdapter());
    await clearAllData();
    localStorage.clear();
    localStorage.setItem(
      'nmc:v1:prefs',
      JSON.stringify({ ...DEFAULT_PREFERENCES, tapDebounceMs: 0, autoAdvance: false })
    );
  });

  it('taps, undoes, navigates with keyboard, and completes a Sughra session', async () => {
    render(
      <TrackerProvider>
        <RecitationStage />
        <CelebrationModal />
      </TrackerProvider>
    );
    await screen.findByTestId('counter-button');

    // Space increments first item.
    fireEvent.keyDown(window, { key: ' ' });
    await waitFor(() => expect(screen.getByTestId('counter-count').textContent).toBe('1'));
    // Backspace undoes.
    fireEvent.keyDown(window, { key: 'Backspace' });
    await waitFor(() => expect(screen.getByTestId('counter-count').textContent).toBe('0'));

    // Complete all 25 Sughra items via DOM.
    const items = getItemsForMode('sughra');
    for (const item of items) {
      for (let i = 0; i < item.targetCount; i += 1) {
        fireEvent.keyDown(window, { key: 'Enter' });
      }
      fireEvent.click(screen.getByTestId('next-btn'));
    }
    await waitFor(() => {
      expect(screen.getByTestId('celebration-modal')).toBeInTheDocument();
    });
    expect(screen.getByTestId('progress-summary').textContent).toContain('25 / 25');
  }, 20000);
});
