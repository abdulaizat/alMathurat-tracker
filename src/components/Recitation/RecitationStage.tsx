import { useEffect, type ReactNode } from 'react';
import { useTracker } from '../../context/TrackerContext';
import { RecitationCard } from './RecitationCard';
import { TactileCounter } from './TactileCounter';
import { WiridDrawer } from './WiridDrawer';
import { resolveItemContent } from '../../data/datasetLoader';
import { t } from '../../i18n/i18n';

export function RecitationStage(): ReactNode {
  const {
    session,
    activeItems,
    activeItem,
    stats,
    slot,
    preferences,
    setActiveItem,
    tap,
    undo,
    resetItem,
    resetSession,
    nextItem,
    prevItem
  } = useTracker();
  const lang = preferences.translationLanguageMode;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === ' ' || event.key === 'Enter') {
        if (target && target.tagName === 'BUTTON') return;
        event.preventDefault();
        tap();
      } else if (event.key === 'Backspace' || event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undo();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prevItem();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        nextItem();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [nextItem, prevItem, tap, undo]);

  if (!session || !activeItem) {
    return <p className="panel">{t('progressSummary', lang, { done: 0, total: 0 })}</p>;
  }

  const count = session.items[activeItem.id]?.count ?? 0;
  const view = resolveItemContent(activeItem, slot, lang);
  const remaining = Math.max(stats.totalTapsTarget - stats.totalTapsDone, 0);

  return (
    <div className="stage-layout">
      <WiridDrawer
        items={activeItems}
        session={session}
        activeItemId={session.activeItemId}
        lang={lang}
        onSelect={setActiveItem}
      />
      <div>
        <RecitationCard item={activeItem} slot={slot} preferences={preferences} />
        <TactileCounter
          count={count}
          target={activeItem.targetCount}
          title={view.title}
          lang={lang}
          disabled={!activeItem}
          onTap={tap}
          onUndo={undo}
          onResetItem={resetItem}
          onResetSession={resetSession}
          onPrev={prevItem}
          onNext={nextItem}
        />
        <section className="panel" aria-label={t('progressSummary', lang, { done: stats.completedItems, total: stats.totalItems })}>
          <p className="progress-text" data-testid="progress-summary">
            {t('progressSummary', lang, { done: stats.completedItems, total: stats.totalItems })}
            {' · '}
            {t('tapsRemaining', lang, { n: remaining })}
          </p>
          <div className="progress-bar" style={{ marginTop: 8 }}>
            <div className="progress-bar-fill" style={{ width: `${stats.percent}%` }} />
          </div>
          <p className="sr-only" aria-live="polite" data-testid="live-region">
            {t('liveTap', lang, { title: view.title, count, target: activeItem.targetCount })}
          </p>
        </section>
      </div>
    </div>
  );
}
