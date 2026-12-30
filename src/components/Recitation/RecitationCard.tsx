import type { ReactNode } from 'react';
import type {
  PrayerSlot,
  RecitationItem,
  TranslationLanguageMode,
  UserPreferences
} from '../../types/mathurat';
import { resolveItemContent } from '../../data/datasetLoader';
import { t } from '../../i18n/i18n';

interface Props {
  item: RecitationItem;
  slot: PrayerSlot;
  preferences: UserPreferences;
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function toArabicDigits(value: number): string {
  return String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export function RecitationCard({ item, slot, preferences }: Props): ReactNode {
  const lang: TranslationLanguageMode = preferences.translationLanguageMode;
  const view = resolveItemContent(item, slot, lang);
  const categoryLabel =
    item.category === 'quran'
      ? t('chipQuran', lang)
      : item.category === 'selawat'
        ? t('chipSelawat', lang)
        : item.category === 'zikir'
          ? t('chipZikir', lang)
          : t('chipDoa', lang);
  const translationLabel =
    view.translationLang === 'ms' ? t('labelTranslationMs', lang) : t('labelTranslationEn', lang);
  const ayahs = view.ayahs && view.ayahs.length > 0 ? view.ayahs : null;
  const inlinePosition = preferences.translationPosition === 'inline';

  const rumiBlock = preferences.showRumi ? (
    <p className="translation-block" data-testid="rumi-text">
      <span className="translation-label">{t('labelRumi', lang)}</span>
      {view.rumi}
    </p>
  ) : null;

  return (
    <article
      className="recitation-card reveal"
      data-testid="recitation-card"
      data-position={inlinePosition ? 'inline' : 'below'}
      style={{ ['--stagger-index' as string]: 1 }}
    >
      <div className="item-meta">
        <span className="item-chip">{t('itemNo', lang, { n: item.order + 1 })}</span>
        <span className="item-chip">{item.sourceRef}</span>
        <span className="item-chip">{categoryLabel}</span>
        <span className="item-chip">{t('itemTarget', lang, { n: item.targetCount })}</span>
        {item.jakimPrintedCount !== undefined && item.jakimPrintedCount !== item.targetCount && (
          <span className="item-chip">{t('itemJakim', lang, { n: item.jakimPrintedCount })}</span>
        )}
      </div>

      <h2 className="item-title" data-testid="item-title">
        {view.title}
      </h2>

      {ayahs && inlinePosition ? (
        <div
          className="arabic-text ayah-list ayah-inline"
          dir="rtl"
          lang="ar"
          data-testid="arabic-text"
          data-scale={preferences.arabicFontScale}
        >
          {ayahs.map((ayah) => (
            <div className="ayah-pair" key={ayah.number}>
              <p className="arabic-ayah" data-testid={`arabic-ayah-${ayah.number}`}>
                {ayah.arabicUthmani}{' '}
                <span
                  className="ayah-number"
                  aria-label={`${t('ayah', lang)} ${ayah.number}`}
                  data-testid={`arabic-ayah-number-${ayah.number}`}
                >
                  {toArabicDigits(ayah.number)}
                </span>
              </p>
              <div
                className="translation-ayah"
                lang={view.translationLang}
                dir="ltr"
                data-testid={`translation-ayah-${ayah.number}`}
              >
                <span
                  className="ayah-number"
                  aria-label={`${t('ayah', lang)} ${ayah.number}`}
                  data-testid={`translation-ayah-number-${ayah.number}`}
                >
                  {ayah.number}
                </span>
                <span>
                  {view.translationLang === 'ms'
                    ? ayah.malayChildFriendly
                    : ayah.englishChildFriendly}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : ayahs ? (
        <div
          className="arabic-text ayah-list"
          dir="rtl"
          lang="ar"
          data-testid="arabic-text"
          data-scale={preferences.arabicFontScale}
        >
          {ayahs.map((ayah) => (
            <p className="arabic-ayah" key={ayah.number} data-testid={`arabic-ayah-${ayah.number}`}>
              {ayah.arabicUthmani}{' '}
              <span
                className="ayah-number"
                aria-label={`${t('ayah', lang)} ${ayah.number}`}
                data-testid={`arabic-ayah-number-${ayah.number}`}
              >
                {toArabicDigits(ayah.number)}
              </span>
            </p>
          ))}
        </div>
      ) : (
        <p
          className="arabic-text"
          dir="rtl"
          lang="ar"
          data-testid="arabic-text"
          data-scale={preferences.arabicFontScale}
        >
          {view.arabicUthmani}
        </p>
      )}

      {!inlinePosition && rumiBlock}

      {ayahs ? (
        !inlinePosition && (
          <div
            className="translation-block quran-translation"
            lang={view.translationLang}
            data-testid="translation-text"
          >
            <span className="translation-label">{translationLabel}</span>
            {ayahs.map((ayah) => (
              <div
                className="translation-ayah"
                key={ayah.number}
                data-testid={`translation-ayah-${ayah.number}`}
              >
                <span
                  className="ayah-number"
                  aria-label={`${t('ayah', lang)} ${ayah.number}`}
                  data-testid={`translation-ayah-number-${ayah.number}`}
                >
                  {ayah.number}
                </span>
                <span>
                  {view.translationLang === 'ms'
                    ? ayah.malayChildFriendly
                    : ayah.englishChildFriendly}
                </span>
              </div>
            ))}
          </div>
        )
      ) : (
        <p
          className={inlinePosition ? 'translation-block translation-inline' : 'translation-block'}
          lang={view.translationLang}
          data-testid="translation-text"
        >
          <span className="translation-label">{translationLabel}</span>
          {view.translation}
        </p>
      )}

      {inlinePosition && rumiBlock}

      {view.virtueTip && (
        <p className="virtue-tip" data-testid="virtue-tip">
          💡 {view.virtueTip}
        </p>
      )}
    </article>
  );
}
