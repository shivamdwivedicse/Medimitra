import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAnalyzeRouter } from '../server/routes/analyze.ts';
import type { GeminiContentClient } from '../server/geminiHandler.ts';
import {
  ANALYZE_JSON_BODY_LIMIT,
  MAX_FILE_SIZE_BYTES,
} from '../src/utils/constants.ts';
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

const mockClient: GeminiContentClient = {
  models: {
    generateContent: vi.fn().mockResolvedValue({ text: '{}' }),
  },
};

const mockAnalyze = vi.fn();

function createTestApp(apiKey: string | undefined = 'test-api-key') {
  const app = express();
  app.use(express.json({ limit: ANALYZE_JSON_BODY_LIMIT }));
  app.use(
    '/api',
    createAnalyzeRouter({
      getApiKey: () => apiKey,
      createClient: () => mockClient,
      analyze: (params) => mockAnalyze(params),
    }),
  );
  return app;
}

describe('POST /api/analyze', () => {
  beforeEach(() => {
    mockAnalyze.mockReset().mockResolvedValue(SAMPLE_REPORT);
    vi.restoreAllMocks();
  });

  it('returns 400 when no files and no notes are provided', async () => {
    const response = await request(createTestApp())
      .post('/api/analyze')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/upload at least one file/i);
    expect(mockAnalyze).not.toHaveBeenCalled();
  });

  it('returns 400 when an uploaded file exceeds the server size limit', async () => {
    const oversizedData = 'A'.repeat(
      Math.ceil((MAX_FILE_SIZE_BYTES * 4) / 3) + 4,
    );
    const response = await request(createTestApp())
      .post('/api/analyze')
      .send({
        files: [
          { name: 'large.jpg', mimeType: 'image/jpeg', data: oversizedData },
        ],
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/exceeds the 5 MB size limit/i);
  });

  it('returns 400 when the file MIME type is not allowed', async () => {
    const response = await request(createTestApp())
      .post('/api/analyze')
      .send({
        files: [{ name: 'record.gif', mimeType: 'image/gif', data: 'Zg==' }],
        notes: '',
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/invalid request data/i);
  });

  it('returns a validated report for a valid request', async () => {
    const response = await request(createTestApp()).post('/api/analyze').send({
      notes: '  Patient note  ',
      language: 'en',
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(SAMPLE_REPORT);
    expect(mockAnalyze).toHaveBeenCalledWith(
      expect.objectContaining({ notes: 'Patient note', language: 'en' }),
    );
  });

  it('returns a safe upstream error without exposing a stack trace', async () => {
    mockAnalyze.mockRejectedValue(new Error('Sensitive upstream stack detail'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await request(createTestApp())
      .post('/api/analyze')
      .send({ notes: 'Medical notes' });

    expect(response.status).toBe(502);
    expect(response.body.error).toBe(
      'Unable to analyze medical records right now. Please try again shortly.',
    );
    expect(JSON.stringify(response.body)).not.toContain('Sensitive upstream');
    expect(JSON.stringify(response.body)).not.toContain('stack');
    errorSpy.mockRestore();
  });

  it('returns a clear configuration error when the Gemini API key is missing', async () => {
    const response = await request(createTestApp(''))
      .post('/api/analyze')
      .send({ notes: 'Medical notes' });

    expect(response.status).toBe(503);
    expect(response.body.error).toMatch(/GEMINI_API_KEY/i);
    expect(mockAnalyze).not.toHaveBeenCalled();
  });
});
