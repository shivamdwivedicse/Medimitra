import { Volume2, VolumeX } from 'lucide-react';
import type { Translations } from '../i18n/en';

interface ReportHeadingProps {
  t: Translations['report'];
  isSpeechSupported: boolean;
  isSpeaking: boolean;
  onToggleSpeech: () => void;
}

/**
 * Renders the health report heading and accessible read-aloud controls.
 * @param props Localized report text and speech control state/actions.
 * @returns The report heading and read-aloud controls.
 */
export function ReportHeading({
  t,
  isSpeechSupported,
  isSpeaking,
  onToggleSpeech,
}: ReportHeadingProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917]">
          {t.title}
        </h1>
        <p className="mt-2 text-lg text-stone-600">{t.subtitle}</p>
      </div>

      <div className="shrink-0">
        {isSpeechSupported ? (
          <button
            type="button"
            onClick={onToggleSpeech}
            aria-pressed={isSpeaking}
            className={`btn-3d min-h-[48px] inline-flex items-center gap-2.5 rounded-xl px-6 py-3 text-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
              isSpeaking
                ? 'bg-[#DC2626] text-white hover:bg-red-700'
                : 'bg-[#0F766E] text-white hover:bg-teal-800'
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX aria-hidden="true" className="h-5 w-5" />
                <span>{t.stopReading}</span>
              </>
            ) : (
              <>
                <Volume2 aria-hidden="true" className="h-5 w-5" />
                <span>{t.readAloud}</span>
              </>
            )}
          </button>
        ) : (
          <p className="text-base text-stone-600">{t.speechUnsupported}</p>
        )}
      </div>
    </div>
  );
}
