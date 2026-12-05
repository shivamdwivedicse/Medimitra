import { Globe } from 'lucide-react';
import type { Translations } from '../i18n/en';
import type { Language } from '../types/medical';

interface UploadIntroProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (language: Language) => void;
}

/**
 * Renders the upload introduction and accessible language selector.
 * @param props Localized copy, selected language, and language change action.
 * @returns The upload introduction section.
 */
export function UploadIntro({
  t,
  language,
  onChangeLanguage,
}: UploadIntroProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div className="space-y-4 max-w-3xl">
          <h1 className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-[1.08] tracking-tight text-[#1C1917] [text-wrap:balance]">
            {t.upload.heroTitle}
          </h1>
          <p className="text-xl text-stone-700 leading-relaxed max-w-2xl">
            {t.upload.heroSubtitle}
          </p>
        </div>

        <div className="shrink-0 space-y-2">
          <span
            id="language-toggle-label"
            className="flex items-center gap-2 text-base font-bold text-stone-700"
          >
            <Globe aria-hidden="true" className="h-4 w-4 text-[#0F766E]" />
            {t.language.label}
          </span>
          <div
            role="group"
            aria-labelledby="language-toggle-label"
            className="inline-flex rounded-xl bg-stone-200/80 p-1 gap-1"
          >
            <button
              type="button"
              aria-pressed={language === 'en'}
              onClick={() => onChangeLanguage('en')}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-base font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-stone-700 hover:text-[#1C1917]'
              }`}
            >
              {t.language.english}
            </button>
            <button
              type="button"
              aria-pressed={language === 'hi'}
              onClick={() => onChangeLanguage('hi')}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-base font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                language === 'hi'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-stone-700 hover:text-[#1C1917]'
              }`}
            >
              {t.language.hindi}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
