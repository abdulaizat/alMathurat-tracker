import { useState, type ReactNode } from 'react';
import type {
  RecitationItem,
  RecitationSession,
  TranslationLanguageMode
} from '../../types/mathurat';
import { t, getUiLocale } from '../../i18n/i18n';

interface Props {
  items: RecitationItem[];
  session: RecitationSession | null;
  activeItemId: string;
  lang: TranslationLanguageMode;
  onSelect: (itemId: string) => void;
}

export function WiridDrawer({ items, session, activeItemId, lang, onSelect }: Props): ReactNode {
  const [open, setOpen] = useState(true);
  const locale = getUiLocale(lang);
  return (
    <aside className="sidebar-drawer" aria-label={t('drawerTitle', lang)}>
      <button
        type="button"
        className="drawer-toggle"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{t('drawerTitle', lang)}</span>
        <span aria-hidden="true">{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <ol className="drawer-list">
          {items.map((item, index) => {
            const progress = session?.items[item.id];
            const count = progress?.count ?? 0;
            const done = count >= item.targetCount;
            const title = locale === 'ms' ? item.titleMalay : item.titleEnglish;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={item.id === activeItemId ? 'active' : ''}
                  onClick={() => onSelect(item.id)}
                  aria-current={item.id === activeItemId ? 'true' : undefined}
                >
                  <span aria-hidden="true">{done ? '✅' : `${index + 1}.`}</span>
                  <span className="drawer-item-title">{title}</span>
                  <span className="drawer-count">
                    {done ? t('drawerDone', lang) : `${count}/${item.targetCount}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </aside>
  );
}
