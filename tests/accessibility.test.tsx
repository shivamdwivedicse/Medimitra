import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { en } from '../src/i18n/en';
import EmergencyPage from '../src/pages/EmergencyPage';
import ReportPage from '../src/pages/ReportPage';
import UploadPage from '../src/pages/UploadPage';
import type { MedicalReport } from '../src/types/medical';

const POPULATED_REPORT: MedicalReport = {
  patient: {
    name: 'Suresh Verma',
    age: '72',
    bloodGroup: 'A+',
  },
  conditions: ['Type 2 Diabetes', 'Mild Hypertension'],
  medicines: [
    {
      name: 'Metformin',
      dose: '500 mg',
      frequency: 'Twice daily after meals',
      purpose: 'Controls blood sugar',
    },
    {
      name: 'Telmisartan',
      dose: '40 mg',
      frequency: 'Once daily morning',
      purpose: 'Controls blood pressure',
    },
  ],
  allergies: ['Sulfa drugs'],
  tests: [
    {
      name: 'HbA1c',
      value: '7.6',
      unit: '%',
      normalRange: '4.0 - 5.6 %',
      status: 'abnormal',
    },
    {
      name: 'Serum Creatinine',
      value: '0.9',
      unit: 'mg/dL',
      normalRange: '0.7 - 1.3 mg/dL',
      status: 'normal',
    },
  ],
  timeline: [
    {
      date: '2026-04-12',
      type: 'test',
      description: 'HbA1c measured at 7.6%.',
    },
    {
      date: '2026-03-02',
      type: 'prescription',
      description: 'Prescribed Metformin 500 mg and Telmisartan 40 mg.',
    },
  ],
  alerts: [
    {
      severity: 'high',
      title: 'HbA1c is above target range',
      explanation:
        'An HbA1c of 7.6% shows average blood sugar has been high over the last 3 months.',
      action: 'Book a follow-up with your physician to review diabetes dosage.',
    },
    {
      severity: 'medium',
      title: 'Check evening dose timing',
      explanation:
        'Prescription slip does not specify exact evening meal timing.',
      action: 'Confirm timing with your pharmacist.',
    },
  ],
  doctorSummary:
    '72-year-old male managing Type 2 Diabetes and Mild Hypertension with Metformin 500mg BID and Telmisartan 40mg OD. Recent HbA1c is 7.6%. Allergic to Sulfa drugs.',
  confidenceNotes: [
    'Handwritten date on the March prescription was partially smudged; please verify.',
  ],
};

describe('WCAG accessibility audit across all 3 pages', () => {
  it('has zero axe violations on UploadPage', async () => {
    const { container } = render(
      <main>
        <UploadPage
          t={en}
          language="en"
          onChangeLanguage={() => {}}
          files={[]}
          onFilesSelected={() => {}}
          onRemoveFile={() => {}}
          notes=""
          onNotesChange={() => {}}
          onVoiceTranscript={() => {}}
          onAnalyze={() => {}}
          isAnalyzing={false}
          loadingStep={0}
          error={null}
          onDismissError={() => {}}
        />
      </main>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has zero axe violations on ReportPage', async () => {
    const { container } = render(
      <main>
        <ReportPage
          t={en}
          language="en"
          report={POPULATED_REPORT}
          onGoToUpload={() => {}}
        />
      </main>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('has zero axe violations on EmergencyPage', async () => {
    const { container } = render(
      <main>
        <EmergencyPage
          t={en}
          report={POPULATED_REPORT}
          onGoToUpload={() => {}}
        />
      </main>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
