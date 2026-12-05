import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  analyzeRecordsOnServer,
  type GeminiContentClient,
} from '../server/geminiHandler.ts';
import {
  parseMedicalReport,
  stripJsonCodeFences,
} from '../src/schemas/medicalSchema.ts';
import type { MedicalReport } from '../src/types/medical.ts';

const SAMPLE_REPORT: MedicalReport = {
  patient: {},
  conditions: [],
  medicines: [],
  allergies: [],
  tests: [],
  timeline: [],
  alerts: [],
  doctorSummary: '',
  confidenceNotes: [],
};

function createMockClient(responseText: string | undefined) {
  const generateContent = vi
    .fn<GeminiContentClient['models']['generateContent']>()
    .mockResolvedValue({ text: responseText });
  const client: GeminiContentClient = {
    models: { generateContent },
  };
  return { client, generateContent };
}

describe('server/geminiHandler', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('builds multimodal parts and the expected structured-output prompt', async () => {
    const { client, generateContent } = createMockClient(
      JSON.stringify(SAMPLE_REPORT),
    );
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await analyzeRecordsOnServer({
      files: [
        {
          name: 'record.jpg',
          mimeType: 'image/jpeg',
          data: 'data:image/jpeg;base64,ZmFrZQ==',
        },
      ],
      notes: '  <b>Medicine note</b>  ',
      language: 'en',
      client,
    });

    const request = generateContent.mock.calls[0][0];
    expect(request.contents.parts).toEqual([
      {
        inlineData: { mimeType: 'image/jpeg', data: 'ZmFrZQ==' },
      },
      { text: 'Patient medical records and notes:\nMedicine note' },
      {
        text: expect.stringContaining(
          'Read all handwritten and printed text in these medical images carefully',
        ),
      },
    ]);
    expect(request.config.systemInstruction).toContain('Never invent data.');
    expect(request.config.responseMimeType).toBe('application/json');
    expect(request.config.responseSchema.type).toBe('OBJECT');
    expect(logSpy).toHaveBeenCalled();
  });

  it('strips optional JSON markdown code fences', () => {
    expect(stripJsonCodeFences('```json\n{"ok":true}\n```')).toBe(
      '{"ok":true}',
    );
    expect(stripJsonCodeFences(' {"ok":true} ')).toBe('{"ok":true}');
  });

  it('validates and normalizes analyzer output through the report schema', () => {
    expect(parseMedicalReport({})).toEqual(SAMPLE_REPORT);
    expect(() =>
      parseMedicalReport({ medicines: [{ dose: '500 mg' }] }),
    ).toThrow('Invalid medical report format');
  });

  it('rejects empty Gemini output without returning an unvalidated report', async () => {
    const { client } = createMockClient('  ');

    await expect(
      analyzeRecordsOnServer({
        files: [],
        notes: 'Patient note',
        language: 'en',
        client,
      }),
    ).rejects.toThrow('Empty response');
  });
});
