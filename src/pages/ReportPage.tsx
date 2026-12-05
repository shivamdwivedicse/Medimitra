import {
  AlertCircle,
  CheckCircle2,
  FileWarning,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { memo, useMemo } from 'react';
import { AlertCard } from '../components/AlertCard';
import { ErrorMessage } from '../components/ErrorMessage';
import { MedicineTable } from '../components/MedicineTable';
import { Timeline } from '../components/Timeline';
import { useSpeech } from '../hooks/useSpeech';
import type { Translations } from '../i18n/en';
import type { Language, MedicalReport } from '../types/medical';

export interface ReportPageProps {
  t: Translations;
  language: Language;
  report: MedicalReport | null;
  error?: string | null;
  onDismissError?: () => void;
  onGoToUpload: () => void;
}

function buildSpeechScript(report: MedicalReport, t: Translations): string {
  const parts: string[] = [t.report.title];

  if (report.alerts.length > 0) {
    parts.push(t.report.alertsTitle);
    for (const alert of report.alerts) {
      parts.push(
        `${t.report.severity[alert.severity]}: ${alert.title}. ${alert.explanation} ${alert.action}`,
      );
    }
  }

  if (report.medicines.length > 0) {
    parts.push(t.report.medicinesTitle);
    for (const med of report.medicines) {
      parts.push(`${med.name}, ${med.dose}, ${med.frequency}, ${med.purpose}.`);
    }
  }

  if (report.doctorSummary) {
    parts.push(report.doctorSummary);
  }

  if (report.confidenceNotes.length > 0) {
    parts.push(t.report.confidenceTitle);
    parts.push(report.confidenceNotes.join(' '));
  }

  return parts.join(' ');
}

/**
 * Tab 2: Displays sorted Danger Checks, Current Medicines, Lab Tests,
 * Health Timeline, Confidence Notes, and Read Aloud playback.
 */
export const ReportPage = memo(function ReportPage({
  t,
  language,
  report,
  error = null,
  onDismissError,
  onGoToUpload,
}: ReportPageProps) {
  const { isSupported, isSpeaking, speak, stop } = useSpeech();

  const speechScript = useMemo(
    () => (report ? buildSpeechScript(report, t) : ''),
    [report, t],
  );

  if (error) {
    return (
      <div className="space-y-6">
        <ErrorMessage
          message={error}
          dismissLabel={t.errors.dismiss}
          onDismiss={onDismissError ?? (() => {})}
        />
        <section className="rounded-2xl border border-stone-200 bg-white p-8 sm:p-12 text-center shadow-sm space-y-5">
          <h1 className="text-3xl font-extrabold text-[#1C1917]">
            {t.report.emptyTitle}
          </h1>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToUpload}
              className="min-h-[48px] px-7 py-3 rounded-xl bg-[#0F766E] text-white text-lg font-bold hover:bg-teal-800 transition-colors cursor-pointer"
            >
              {t.report.goToUpload}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (!report) {
    return (
      <section className="rounded-2xl border border-stone-200 bg-white p-8 sm:p-12 text-center shadow-sm space-y-5">
        <h1 className="text-3xl font-extrabold text-[#1C1917]">
          {t.report.emptyTitle}
        </h1>
        <p className="text-xl text-stone-600 max-w-xl mx-auto leading-relaxed">
          {t.report.emptyDescription}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onGoToUpload}
            className="min-h-[48px] px-7 py-3 rounded-xl bg-[#0F766E] text-white text-lg font-bold hover:bg-teal-800 transition-colors cursor-pointer"
          >
            {t.report.goToUpload}
          </button>
        </div>
      </section>
    );
  }

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(speechScript, language);
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917]">
            {t.report.title}
          </h1>
          <p className="mt-2 text-lg text-stone-600">{t.report.subtitle}</p>
        </div>

        <div className="shrink-0">
          {isSupported ? (
            <button
              type="button"
              onClick={handleToggleSpeech}
              aria-pressed={isSpeaking}
              className={`min-h-[48px] inline-flex items-center gap-2.5 rounded-xl px-6 py-3 text-lg font-bold transition-colors whitespace-nowrap cursor-pointer ${
                isSpeaking
                  ? 'bg-[#DC2626] text-white hover:bg-red-700'
                  : 'bg-[#0F766E] text-white hover:bg-teal-800'
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX aria-hidden="true" className="h-5 w-5" />
                  <span>{t.report.stopReading}</span>
                </>
              ) : (
                <>
                  <Volume2 aria-hidden="true" className="h-5 w-5" />
                  <span>{t.report.readAloud}</span>
                </>
              )}
            </button>
          ) : (
            <p className="text-base text-stone-600">
              {t.report.speechUnsupported}
            </p>
          )}
        </div>
      </div>

      {report.confidenceNotes.length > 0 && (
        <section
          aria-labelledby="confidence-notes-heading"
          className="rounded-2xl border border-[#F97316] bg-[#FFF7ED] p-6 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2.5">
            <FileWarning
              aria-hidden="true"
              className="h-6 w-6 shrink-0 text-[#C2410C]"
            />
            <h2
              id="confidence-notes-heading"
              className="text-xl font-bold text-[#9A3412]"
            >
              {t.report.confidenceTitle}
            </h2>
          </div>
          <ul className="space-y-2 text-lg text-[#1C1917] leading-relaxed">
            {report.confidenceNotes.map((note, idx) => (
              <li key={`${note}-${idx}`}>• {note}</li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="danger-checks-heading" className="space-y-5">
        <h2
          id="danger-checks-heading"
          className="text-3xl font-extrabold text-[#1C1917]"
        >
          {t.report.alertsTitle}
        </h2>

        {report.alerts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5">
            {report.alerts.map((alert, idx) => (
              <AlertCard
                key={`${alert.severity}-${alert.title}-${idx}`}
                alert={alert}
                t={t.report}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-teal-200 bg-[#F0FDFA] p-6 flex items-start gap-4">
            <ShieldCheck
              aria-hidden="true"
              className="h-7 w-7 shrink-0 text-[#0F766E] mt-0.5"
            />
            <div>
              <h3 className="text-xl font-bold text-[#1C1917]">
                {t.report.noAlertsTitle}
              </h3>
              <p className="mt-1 text-lg text-stone-700">
                {t.report.noAlertsDescription}
              </p>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="medicines-heading" className="space-y-5">
        <h2
          id="medicines-heading"
          className="text-3xl font-extrabold text-[#1C1917]"
        >
          {t.report.medicinesTitle}
        </h2>
        <MedicineTable medicines={report.medicines} t={t.report} />
      </section>

      <section aria-labelledby="tests-heading" className="space-y-5">
        <h2
          id="tests-heading"
          className="text-3xl font-extrabold text-[#1C1917]"
        >
          {t.report.testsTitle}
        </h2>

        {report.tests.length === 0 ? (
          <p className="rounded-2xl border border-stone-200 bg-white p-6 text-lg text-stone-600">
            {t.report.noTests}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full text-left border-collapse">
              <caption className="sr-only">{t.report.testsTitle}</caption>
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  <th
                    scope="col"
                    className="py-4 px-5 text-base font-bold text-[#1C1917]"
                  >
                    {t.report.testCols.name}
                  </th>
                  <th
                    scope="col"
                    className="py-4 px-5 text-base font-bold text-[#1C1917]"
                  >
                    {t.report.testCols.value}
                  </th>
                  <th
                    scope="col"
                    className="py-4 px-5 text-base font-bold text-[#1C1917]"
                  >
                    {t.report.testCols.normalRange}
                  </th>
                  <th
                    scope="col"
                    className="py-4 px-5 text-base font-bold text-[#1C1917]"
                  >
                    {t.report.testCols.status}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {report.tests.map((test, idx) => {
                  const isAbnormal = test.status === 'abnormal';
                  return (
                    <tr
                      key={`${test.name}-${idx}`}
                      className="hover:bg-stone-50/70 transition-colors"
                    >
                      <td className="py-4 px-5 text-lg font-bold text-[#1C1917]">
                        {test.name}
                      </td>
                      <td className="py-4 px-5 text-lg font-semibold text-[#1C1917] tabular-nums">
                        {test.value} {test.unit}
                      </td>
                      <td className="py-4 px-5 text-lg text-stone-700 tabular-nums">
                        {test.normalRange}
                      </td>
                      <td className="py-4 px-5 text-lg font-bold">
                        <span
                          className={`inline-flex items-center gap-2 ${
                            isAbnormal ? 'text-[#991B1B]' : 'text-[#0F766E]'
                          }`}
                        >
                          {isAbnormal ? (
                            <AlertCircle
                              aria-hidden="true"
                              className="h-5 w-5 text-[#DC2626]"
                            />
                          ) : (
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-5 w-5 text-[#0F766E]"
                            />
                          )}
                          <span>{t.report.testStatus[test.status]}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="timeline-heading" className="space-y-5">
        <h2
          id="timeline-heading"
          className="text-3xl font-extrabold text-[#1C1917]"
        >
          {t.report.timelineTitle}
        </h2>
        <Timeline events={report.timeline} t={t.report} />
      </section>
    </div>
  );
});

export default ReportPage;
