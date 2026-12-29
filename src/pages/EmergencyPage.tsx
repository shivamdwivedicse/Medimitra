import { memo } from 'react';
import { DoctorSummary } from '../components/DoctorSummary';
import { EmergencyCard } from '../components/EmergencyCard';
import type { Translations } from '../i18n/en';
import type { MedicalReport } from '../types/medical';

export interface EmergencyPageProps {
  t: Translations;
  report: MedicalReport | null;
  onGoToUpload: () => void;
}

/**
 * Tab 3: High-contrast Emergency Card with Call 112 and printable 1-page Doctor Summary.
 * @param props Localized copy, report data, and upload navigation.
 * @returns The emergency page or its empty state.
 */
export const EmergencyPage = memo(function EmergencyPage({
  t,
  report,
  onGoToUpload,
}: EmergencyPageProps) {
  if (!report) {
    return (
      <section className="panel rounded-3xl border border-stone-200 bg-white p-8 sm:p-12 text-center space-y-5">
        <h1 className="text-3xl font-extrabold text-[#1C1917]">
          {t.emergency.emptyTitle}
        </h1>
        <p className="text-xl text-stone-600 max-w-xl mx-auto leading-relaxed">
          {t.emergency.emptyDescription}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onGoToUpload}
            className="btn-3d min-h-[48px] px-7 py-3 rounded-xl bg-[#0F766E] text-white text-lg font-bold hover:bg-teal-800 transition-colors cursor-pointer"
          >
            {t.emergency.goToUpload}
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-10">
      <h1 className="no-print text-3xl sm:text-4xl font-extrabold text-[#1C1917]">
        {t.tabs.emergency}
      </h1>

      <EmergencyCard report={report} t={t.emergency} />

      <DoctorSummary report={report} t={t.emergency} />
    </div>
  );
});

export default EmergencyPage;
