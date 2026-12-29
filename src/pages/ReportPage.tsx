import { memo, useMemo } from 'react';
import { AlertsSection } from '../components/AlertsSection';
import { ConfidenceNotes } from '../components/ConfidenceNotes';
import { LabTestsTable } from '../components/LabTestsTable';
import { MedicineTable } from '../components/MedicineTable';
import { ReportEmptyState } from '../components/ReportEmptyState';
import { ReportHeading } from '../components/ReportHeading';
import { ReportStats } from '../components/ReportStats';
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
 * @param props Localized copy, report state, speech language, and navigation actions.
 * @returns The report page or its empty/error state.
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

  if (error || !report) {
    return (
      <ReportEmptyState
        t={t}
        error={error}
        onDismissError={onDismissError}
        onGoToUpload={onGoToUpload}
      />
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
      <ReportHeading
        t={t.report}
        isSpeechSupported={isSupported}
        isSpeaking={isSpeaking}
        onToggleSpeech={handleToggleSpeech}
      />

      <ReportStats report={report} t={t.report} />

      <ConfidenceNotes
        title={t.report.confidenceTitle}
        notes={report.confidenceNotes}
      />

      <AlertsSection alerts={report.alerts} t={t.report} />

      <section aria-labelledby="medicines-heading" className="space-y-5">
        <h2
          id="medicines-heading"
          className="text-3xl font-extrabold text-[#1C1917]"
        >
          {t.report.medicinesTitle}
        </h2>
        <MedicineTable medicines={report.medicines} t={t.report} />
      </section>

      <LabTestsTable tests={report.tests} t={t.report} />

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
