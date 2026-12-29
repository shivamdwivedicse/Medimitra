import { ErrorMessage } from './ErrorMessage';
import type { Translations } from '../i18n/en';

interface ReportEmptyStateProps {
  t: Translations;
  error?: string | null;
  onDismissError?: () => void;
  onGoToUpload: () => void;
}

/**
 * Renders the empty report prompt and any analysis error with its recovery action.
 * @param props Localized copy, optional error handlers, and upload navigation.
 * @returns The empty report or error recovery view.
 */
export function ReportEmptyState({
  t,
  error = null,
  onDismissError,
  onGoToUpload,
}: ReportEmptyStateProps) {
  return (
    <div className="space-y-6">
      {error && (
        <ErrorMessage
          message={error}
          dismissLabel={t.errors.dismiss}
          onDismiss={onDismissError ?? (() => {})}
        />
      )}
      <section className="panel rounded-3xl border border-stone-200 bg-white p-8 sm:p-12 text-center space-y-5">
        <h1 className="text-3xl font-extrabold text-[#1C1917]">
          {t.report.emptyTitle}
        </h1>
        {!error && (
          <p className="text-xl text-stone-600 max-w-xl mx-auto leading-relaxed">
            {t.report.emptyDescription}
          </p>
        )}
        <div className="pt-2">
          <button
            type="button"
            onClick={onGoToUpload}
            className="btn-3d min-h-[48px] px-7 py-3 rounded-xl bg-[#0F766E] text-white text-lg font-bold hover:bg-teal-800 transition-colors cursor-pointer"
          >
            {t.report.goToUpload}
          </button>
        </div>
      </section>
    </div>
  );
}
