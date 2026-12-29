import { Printer } from 'lucide-react';
import { memo } from 'react';
import type { Translations } from '../i18n/en';
import type { MedicalReport } from '../types/medical';

export interface DoctorSummaryProps {
  report: MedicalReport;
  t: Translations['emergency'];
}

/**
 * Clean 1-page printable clinical handoff summary with medical disclaimer.
 * @param props Report content and localized summary labels.
 * @returns The printable doctor summary.
 */
export const DoctorSummary = memo(function DoctorSummary({
  report,
  t,
}: DoctorSummaryProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      aria-labelledby="doctor-summary-heading"
      className="print-summary-card panel rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-200 pb-5">
        <h2
          id="doctor-summary-heading"
          className="text-3xl font-extrabold text-[#1C1917]"
        >
          {t.doctorSummaryTitle}
        </h2>

        <button
          type="button"
          onClick={handlePrint}
          className="no-print btn-3d min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0F766E] px-6 py-3 text-lg font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer aria-hidden="true" className="h-5 w-5" />
          <span>{t.printSummary}</span>
        </button>
      </div>

      <p className="text-lg text-[#1C1917] leading-relaxed whitespace-pre-line">
        {report.doctorSummary || t.notSpecified}
      </p>

      <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-base font-medium text-stone-700">
        {t.disclaimer}
      </div>
    </section>
  );
});
