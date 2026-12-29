import { Globe } from 'lucide-react';
import type { Translations } from '../i18n/en';
import type { Language } from '../types/medical';
import { HeroScene } from './three/HeroScene';

interface UploadIntroProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (language: Language) => void;
}

/**
 * Renders the 3D hero, upload introduction and accessible language selector.
 * @param props Localized copy, selected language, and language change action.
 * @returns The upload introduction section.
 */
export function UploadIntro({
  t,
  language,
  onChangeLanguage,
}: UploadIntroProps) {
  const option = (value: Language, label: string) => (
    <button
      type="button"
      aria-pressed={language === value}
      onClick={() => onChangeLanguage(value)}
      className={`min-h-[44px] px-4 py-2 rounded-full text-base font-semibold transition-colors whitespace-nowrap cursor-pointer ${
        language === value
          ? 'bg-white text-[#0a2a33] shadow-md'
          : 'text-white hover:bg-white/15'
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 className="text-[clamp(2.5rem,4.6vw,3.9rem)] font-extrabold leading-[1.08] tracking-tight [text-wrap:balance]">
          {t.upload.heroTitle}
        </h1>
        <p className="text-xl leading-relaxed text-teal-50 max-w-xl">
          {t.upload.heroSubtitle}
        </p>
        <div className="space-y-2">
          <span
            id="language-toggle-label"
            className="flex items-center gap-2 text-base font-bold text-teal-100"
          >
            <Globe aria-hidden="true" className="h-4 w-4" />
            {t.language.label}
          </span>
          <div
            role="group"
            aria-labelledby="language-toggle-label"
            className="inline-flex rounded-full bg-white/10 ring-1 ring-white/25 p-1 gap-1"
          >
            {option('en', t.language.english)}
            {option('hi', t.language.hindi)}
          </div>
        </div>
      </div>
      <HeroScene language={language} />
    </section>
  );
}
