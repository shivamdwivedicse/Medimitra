import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { AlertsSection } from '../src/components/AlertsSection';
import { ConfidenceNotes } from '../src/components/ConfidenceNotes';
import { LabTestsTable } from '../src/components/LabTestsTable';
import { ReportEmptyState } from '../src/components/ReportEmptyState';
import { ReportHeading } from '../src/components/ReportHeading';
import { UploadIntro } from '../src/components/UploadIntro';
import { UploadedFileItem } from '../src/components/UploadedFileItem';
import { en } from '../src/i18n/en';
import type {
  HealthAlert,
  LabTest,
  UploadedRecordFile,
} from '../src/types/medical';

const ALERT: HealthAlert = {
  severity: 'high',
  title: 'Review this medicine',
  explanation: 'A medicine detail needs to be checked.',
  action: 'Ask your clinician.',
};

const LAB_TEST: LabTest = {
  name: 'Fasting glucose',
  value: '165',
  unit: 'mg/dL',
  normalRange: '70-99',
  status: 'abnormal',
};

const UPLOADED_FILE: UploadedRecordFile = {
  id: 'record-1',
  name: 'lab-report.pdf',
  mimeType: 'application/pdf',
  size: 1024,
  base64Data: 'ZmFrZQ==',
};

describe('extracted display components', () => {
  it('renders the report sections with accessible headings and table labels', async () => {
    const { container } = render(
      <main>
        <ReportHeading
          t={en.report}
          isSpeechSupported
          isSpeaking={false}
          onToggleSpeech={vi.fn()}
        />
        <ConfidenceNotes
          title={en.report.confidenceTitle}
          notes={['Verify the handwritten date.']}
        />
        <AlertsSection alerts={[ALERT]} t={en.report} />
        <LabTestsTable tests={[LAB_TEST]} t={en.report} />
      </main>,
    );

    expect(
      screen.getByRole('button', { name: en.report.readAloud }),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('heading', { name: en.report.confidenceTitle }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: ALERT.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('table', { name: en.report.testsTitle }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders the upload introduction with an accessible language toggle', async () => {
    const onChangeLanguage = vi.fn();
    const { container } = render(
      <main>
        <UploadIntro t={en} language="en" onChangeLanguage={onChangeLanguage} />
      </main>,
    );

    const languageGroup = screen.getByRole('group', {
      name: en.language.label,
    });
    expect(languageGroup).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: en.language.hindi }));
    expect(onChangeLanguage).toHaveBeenCalledWith('hi');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders the empty report recovery action accessibly', async () => {
    const { container } = render(
      <main>
        <ReportEmptyState t={en} onGoToUpload={vi.fn()} />
      </main>,
    );

    expect(
      screen.getByRole('heading', { name: en.report.emptyTitle }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: en.report.goToUpload }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders uploaded file metadata with an accessible remove button', async () => {
    const onRemove = vi.fn();
    const { container } = render(
      <main>
        <h1>Uploaded record</h1>
        <ul>
          <UploadedFileItem
            file={UPLOADED_FILE}
            index={0}
            t={en.upload}
            disabled={false}
            onRemove={onRemove}
          />
        </ul>
      </main>,
    );

    expect(screen.getByText(/1 KB.*PDF Document/)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', {
        name: `${en.upload.removeFile} ${UPLOADED_FILE.name}`,
      }),
    );
    expect(onRemove).toHaveBeenCalledWith(UPLOADED_FILE.id);
    expect(await axe(container)).toHaveNoViolations();
  });
});
