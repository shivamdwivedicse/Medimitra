import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  analyzeRecordsOnServer,
  type GeminiContentClient,
} from '../server/geminiHandler';
import App from '../src/App';
import {
  analyzeMedicalRecords,
  clearAnalysisCache,
} from '../src/services/geminiService';
import type { MedicalReport } from '../src/types/medical';

const SAMPLE_REPORT: MedicalReport = {
  patient: {
    name: 'Mohan Lal',
    age: '71',
    bloodGroup: 'O+',
  },
  conditions: ['Type 2 Diabetes'],
  medicines: [
    {
      name: 'Metformin',
      dose: '500 mg',
      frequency: 'Twice daily',
      purpose: 'Controls blood sugar',
    },
    {
      name: 'Warfarin',
      dose: '5 mg',
      frequency: 'Once daily',
      purpose: 'Blood thinner',
    },
  ],
  allergies: ['Penicillin'],
  tests: [
    {
      name: 'Fasting Glucose',
      value: '165',
      unit: 'mg/dL',
      normalRange: '70-99',
      status: 'abnormal',
    },
  ],
  timeline: [
    {
      date: '2026-03-01',
      type: 'test',
      description: 'Fasting glucose 165 mg/dL',
    },
  ],
  alerts: [
    {
      severity: 'high',
      title: 'High Fasting Blood Sugar',
      explanation: 'Your fasting sugar is higher than normal.',
      action: 'Share this result with your doctor this week.',
    },
  ],
  doctorSummary: '71M with Type 2 Diabetes on Metformin 500mg BID.',
  confidenceNotes: [],
};

describe('geminiService (client) and geminiHandler (server)', () => {
  beforeEach(() => {
    clearAnalysisCache();
    vi.restoreAllMocks();
  });

  it('returns validated report and caches repeat identical requests', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => SAMPLE_REPORT,
    });
    vi.stubGlobal('fetch', fetchMock);

    const payload = {
      files: [],
      notes: 'Metformin 500mg twice daily',
      language: 'en' as const,
    };

    const first = await analyzeMedicalRecords(payload);
    expect(first.fromCache).toBe(false);
    expect(first.report.patient.name).toBe('Mohan Lal');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const second = await analyzeMedicalRecords(payload);
    expect(second.fromCache).toBe(true);
    expect(second.report).toEqual(first.report);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws a safe validation error when API returns malformed report data', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        alerts: [{ severity: 'invalid', title: 'Bad' }],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      analyzeMedicalRecords({
        files: [],
        notes: 'Test note',
        language: 'en',
      }),
    ).rejects.toThrow('Invalid medical report format');
  });

  it('surfaces friendly server errors when API responds with an HTTP error', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        error: 'Unable to analyze medical records right now.',
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      analyzeMedicalRecords({
        files: [],
        notes: 'Test note',
        language: 'en',
      }),
    ).rejects.toThrow('Unable to analyze medical records right now.');
  });

  it('calls Gemini generateContent with pasted text part, handles fenced JSON, malformed JSON, and errors', async () => {
    const generateContentMock = vi
      .fn<GeminiContentClient['models']['generateContent']>()
      .mockResolvedValueOnce({
        text: `\`\`\`json\n${JSON.stringify(SAMPLE_REPORT)}\n\`\`\``,
      })
      .mockResolvedValueOnce({ text: '{not-valid-json' })
      .mockRejectedValueOnce(new Error('Upstream timeout'));

    const mockClient: GeminiContentClient = {
      models: { generateContent: generateContentMock },
    };

    const success = await analyzeRecordsOnServer({
      files: [
        {
          name: 'rx.jpg',
          mimeType: 'image/jpeg',
          data: 'ZmFrZQ==',
        },
      ],
      notes: 'Glycomet 500mg BD and Warfarin 5mg OD',
      language: 'en',
      client: mockClient,
    });

    expect(success.medicines[0].name).toBe('Metformin');
    expect(generateContentMock).toHaveBeenCalledTimes(1);

    const firstCallArg = generateContentMock.mock.calls[0][0];
    const inlineParts = firstCallArg.contents.parts.filter(
      (p): p is { inlineData: { mimeType: string; data: string } } =>
        'inlineData' in p,
    );
    expect(inlineParts).toHaveLength(1);
    expect(inlineParts[0]).toEqual({
      inlineData: {
        mimeType: 'image/jpeg',
        data: 'ZmFrZQ==',
      },
    });

    const textParts = firstCallArg.contents.parts
      .filter((p): p is { text: string } => 'text' in p)
      .map((p) => p.text)
      .join('\n');
    expect(textParts).toContain('Glycomet 500mg BD and Warfarin 5mg OD');
    expect(textParts).toContain(
      'Read all handwritten and printed text in these medical images carefully',
    );

    await expect(
      analyzeRecordsOnServer({
        files: [],
        notes: 'Bad JSON test',
        language: 'en',
        client: mockClient,
      }),
    ).rejects.toThrow('Malformed JSON');

    await expect(
      analyzeRecordsOnServer({
        files: [],
        notes: 'Upstream error test',
        language: 'en',
        client: mockClient,
      }),
    ).rejects.toThrow('Upstream timeout');
  });

  it('sends inlineData parts for uploaded images and shows unreadable message when no medical info is extracted', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        patient: {},
        conditions: [],
        medicines: [],
        allergies: [],
        tests: [],
        timeline: [],
        alerts: [],
        doctorSummary: '',
        confidenceNotes: ['Image too blurry to read'],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(createElement(App));

    const fileInput = await screen.findByLabelText(
      /Drop prescriptions or lab reports here/i,
    );
    const imgFile = new File([new Uint8Array([255, 216, 255])], 'blurry.jpg', {
      type: 'image/jpeg',
    });
    await user.upload(fileInput, imgFile);

    await screen.findByAltText('Uploaded medical record 1');

    const analyzeBtn = screen.getByRole('button', {
      name: /Analyze My Records/i,
    });
    await user.click(analyzeBtn);

    const alertBanner = await screen.findByRole('alert');
    expect(alertBanner).toHaveTextContent(
      /We couldn't read this image clearly\. Try a sharper, well-lit photo\./i,
    );

    const requestBody = JSON.parse(
      fetchMock.mock.calls[0][1].body as string,
    ) as {
      files: Array<{ mimeType: string; data: string }>;
    };
    expect(requestBody.files).toHaveLength(1);
    expect(requestBody.files[0].mimeType).toBe('image/jpeg');
    expect(requestBody.files[0].data).not.toContain('data:');
  });

  it('renders medicines, lab values, and alerts on Health Report when pasted text analysis succeeds', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => SAMPLE_REPORT,
    });
    vi.stubGlobal('fetch', fetchMock);

    render(createElement(App));

    const textarea = await screen.findByLabelText(
      /Paste notes, symptoms, or prescription text/i,
    );
    await user.type(
      textarea,
      'Metformin 500mg BD, Warfarin 5mg OD, Fasting Glucose 165 mg/dL',
    );

    const analyzeBtn = screen.getByRole('button', {
      name: /Analyze My Records/i,
    });
    await user.click(analyzeBtn);

    expect(
      await screen.findByRole('heading', { name: /Your Health Report/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('High Fasting Blood Sugar')).toBeInTheDocument();
    expect(screen.getByText('Metformin')).toBeInTheDocument();
    expect(screen.getByText('Warfarin')).toBeInTheDocument();
    expect(screen.getByText('Fasting Glucose')).toBeInTheDocument();
    expect(
      screen.queryByText(/No urgent warnings detected/i),
    ).not.toBeInTheDocument();
  });

  it('shows a visible role="alert" error instead of empty report when response validation fails', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        alerts: [{ severity: 'invalid-severity', title: 'Corrupt' }],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(createElement(App));

    const textarea = await screen.findByLabelText(
      /Paste notes, symptoms, or prescription text/i,
    );
    await user.type(textarea, 'Aspirin 75mg OD + Warfarin 5mg OD');

    const analyzeBtn = screen.getByRole('button', {
      name: /Analyze My Records/i,
    });
    await user.click(analyzeBtn);

    const alertBanner = await screen.findByRole('alert');
    expect(alertBanner).toHaveTextContent(/Invalid medical report format/i);
    expect(
      screen.queryByText(/No urgent warnings detected/i),
    ).not.toBeInTheDocument();

    // Switching to Health Report tab while error is active must still show the error, never "No urgent warnings detected"
    const reportTab = screen.getByRole('tab', { name: 'Health Report' });
    await user.click(reportTab);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Invalid medical report format/i,
    );
    expect(
      screen.queryByText(/No urgent warnings detected/i),
    ).not.toBeInTheDocument();
  });
});
