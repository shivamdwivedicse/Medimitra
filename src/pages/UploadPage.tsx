import { ArrowRight } from 'lucide-react';
import { memo } from 'react';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingState } from '../components/LoadingState';
import { UploadIntro } from '../components/UploadIntro';
import { UploadZone } from '../components/UploadZone';
import { VoiceInput } from '../components/VoiceInput';
import type { Translations } from '../i18n/en';
import type { Language, UploadedRecordFile } from '../types/medical';

export interface UploadPageProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  files: UploadedRecordFile[];
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  onVoiceTranscript: (transcript: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  loadingStep: number;
  error: string | null;
  onDismissError: () => void;
}

/**
 * Tab 1: Upload prescriptions, lab reports, PDFs, typed notes, or voice notes.
 * @param props Upload state, localized copy, and intake actions.
 * @returns The upload page.
 */
export const UploadPage = memo(function UploadPage({
  t,
  language,
  onChangeLanguage,
  files,
  onFilesSelected,
  onRemoveFile,
  notes,
  onNotesChange,
  onVoiceTranscript,
  onAnalyze,
  isAnalyzing,
  loadingStep,
  error,
  onDismissError,
}: UploadPageProps) {
  return (
    <div className="space-y-10">
      <UploadIntro
        t={t}
        language={language}
        onChangeLanguage={onChangeLanguage}
      />

      <ErrorMessage
        message={error}
        dismissLabel={t.errors.dismiss}
        onDismiss={onDismissError}
      />

      {isAnalyzing && (
        <LoadingState
          title={t.loading.title}
          stepText={t.loading.steps[loadingStep] ?? t.loading.steps[0]}
        />
      )}

      <section
        aria-label={t.tabs.upload}
        className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm space-y-8"
      >
        <UploadZone
          files={files}
          onFilesSelected={onFilesSelected}
          onRemoveFile={onRemoveFile}
          t={t.upload}
          disabled={isAnalyzing}
        />

        <div className="border-t border-stone-200 pt-8 space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="medical-notes-input"
              className="block text-xl font-bold text-[#1C1917]"
            >
              {t.upload.notesLabel}
            </label>
            <textarea
              id="medical-notes-input"
              rows={5}
              value={notes}
              disabled={isAnalyzing}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder={t.upload.notesPlaceholder}
              className="w-full rounded-2xl border border-stone-300 bg-[#FAFAF9] p-4 text-lg text-[#1C1917] placeholder:text-stone-500 focus:border-[#0F766E] focus:bg-white transition-colors"
            />
          </div>

          <VoiceInput
            language={language}
            onTranscript={onVoiceTranscript}
            label={t.upload.voiceLabel}
            t={t.voice}
            disabled={isAnalyzing}
          />
        </div>

        <div className="pt-2">
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onAnalyze}
            className="w-full sm:w-auto min-h-[56px] inline-flex items-center justify-center gap-3 rounded-2xl bg-[#0F766E] px-8 py-4 text-xl font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <span>
              {isAnalyzing ? t.upload.analyzingButton : t.upload.analyzeButton}
            </span>
            <ArrowRight aria-hidden="true" className="h-6 w-6" />
          </button>
        </div>
      </section>
    </div>
  );
});

export default UploadPage;
