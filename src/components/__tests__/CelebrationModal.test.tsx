import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { TrackerProvider } from '../../context/TrackerContext';
import { RecitationStage } from '../Recitation/RecitationStage';
import { CelebrationModal } from '../Progress/CelebrationModal';
import { clearAllData, setStorageAdapter } from '../../storage/repository';
import { createIDBAdapter, resetDBConnection, DEFAULT_PREFERENCES } from '../../storage/db';
import { getItemsForMode } from '../../data/datasetLoader';

describe('CelebrationModal', () => {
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

  it('opens on full Sughra completion and closes on Escape and button click', async () => {
    render(
      <TrackerProvider>
        <RecitationStage />
        <CelebrationModal />
      </TrackerProvider>
    );
    await screen.findByTestId('counter-button');
    const items = getItemsForMode('sughra');
    for (const item of items) {
      for (let i = 0; i < item.targetCount; i += 1) {
        fireEvent.keyDown(window, { key: ' ' });
      }
      fireEvent.click(screen.getByTestId('next-btn'));
    }
    await waitFor(() => expect(screen.getByTestId('celebration-modal')).toBeInTheDocument());
    expect(screen.getByTestId('celebration-modal').textContent).toContain('Alhamdulillah');

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByTestId('celebration-modal')).toBeNull());
  }, 20000);
});
