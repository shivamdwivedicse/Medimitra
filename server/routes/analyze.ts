import express, { type Request, type Response } from 'express';
import {
  analyzeRecordsOnServer,
  createGeminiClient,
} from '../geminiHandler.ts';
import {
  ANALYZE_API_KEY_MISSING_MESSAGE,
  ANALYZE_ERROR_LOG_PREFIX,
  ANALYZE_FAILURE_MESSAGE,
  ANALYZE_FILE_TOO_LARGE_MESSAGE,
  ANALYZE_INVALID_REPORT_MESSAGE,
  ANALYZE_INVALID_REQUEST_MESSAGE,
  ANALYZE_MISSING_INPUT_MESSAGE,
  ERROR_FILE_NAME_LENGTH,
  GEMINI_API_KEY_ENV,
  MAX_FILE_SIZE_BYTES,
  MAX_NOTES_LENGTH,
} from '../../src/utils/constants.ts';
import { sanitizeText } from '../../src/utils/sanitize.ts';
import { analyzeRequestSchema, estimateBase64Bytes } from '../validation.ts';
import type { GeminiContentClient } from '../geminiHandler.ts';
import type { AnalysisFilePayload, Language } from '../../src/types/medical.ts';

interface AnalyzeRequestData {
  files: AnalysisFilePayload[];
  notes: string;
  language: Language;
}

interface AnalyzeRouteDependencies {
  getApiKey: () => string | undefined;
  createClient: (apiKey: string) => GeminiContentClient;
  analyze: (
    params: AnalyzeRequestData & { client: GeminiContentClient },
  ) => Promise<unknown>;
}

const DEFAULT_DEPENDENCIES: AnalyzeRouteDependencies = {
  getApiKey: () => process.env[GEMINI_API_KEY_ENV]?.trim(),
  createClient: createGeminiClient,
  analyze: analyzeRecordsOnServer,
};

/**
 * Creates the POST /api/analyze router, allowing tests to replace Gemini access.
 * @param dependencies Optional server analysis dependencies.
 * @returns An Express router for the analysis endpoint.
 */
export function createAnalyzeRouter(
  dependencies: Partial<AnalyzeRouteDependencies> = {},
): express.Router {
  const { getApiKey, createClient, analyze } = {
    ...DEFAULT_DEPENDENCIES,
    ...dependencies,
  };
  const router = express.Router();

  router.post('/analyze', async (req: Request, res: Response) => {
    const parsedBody = analyzeRequestSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ error: ANALYZE_INVALID_REQUEST_MESSAGE });
      return;
    }

    const { files, notes, language } = parsedBody.data;
    const cleanedNotes = sanitizeText(notes, MAX_NOTES_LENGTH);

    if (files.length === 0 && cleanedNotes.length === 0) {
      res.status(400).json({ error: ANALYZE_MISSING_INPUT_MESSAGE });
      return;
    }

    for (const file of files) {
      if (estimateBase64Bytes(file.data) > MAX_FILE_SIZE_BYTES) {
        res.status(400).json({
          error: `File "${sanitizeText(file.name, ERROR_FILE_NAME_LENGTH)}" ${ANALYZE_FILE_TOO_LARGE_MESSAGE}`,
        });
        return;
      }
    }

    const apiKey = getApiKey();
    if (!apiKey) {
      res.status(503).json({ error: ANALYZE_API_KEY_MISSING_MESSAGE });
      return;
    }

    try {
      const client = createClient(apiKey);
      const report = await analyze({
        files,
        notes: cleanedNotes,
        language,
        client,
      });
      res.status(200).json(report);
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.error(ANALYZE_ERROR_LOG_PREFIX, error);
      }
      const message =
        error instanceof Error &&
        (error.message.includes('Invalid medical report') ||
          error.message.includes('Malformed') ||
          error.message.includes('Empty response'))
          ? ANALYZE_INVALID_REPORT_MESSAGE
          : ANALYZE_FAILURE_MESSAGE;
      res.status(502).json({ error: message });
    }
  });

  return router;
}
