import {
  parseMedicalReport,
  stripJsonCodeFences,
} from '../schemas/medicalSchema';
import type { AnalysisRequestPayload, MedicalReport } from '../types/medical';
import {
  ANALYZE_API_ENDPOINT,
  GEMINI_INSTRUCTION_SUMMARY_BYTES,
  SAFE_ERROR_MESSAGE_LENGTH,
} from '../utils/constants';
import { sanitizeText } from '../utils/sanitize';
import { computeInputHash } from '../utils/validation';

const reportCache = new Map<string, MedicalReport>();

export interface AnalysisResponse {
  report: MedicalReport;
  fromCache: boolean;
}

/**
 * Clears the in-memory analysis cache when the user resets their session.
 * @returns Nothing.
 */
export function clearAnalysisCache(): void {
  reportCache.clear();
}

/**
 * Sends uploaded medical files (base64 without data URL prefix) and pasted/dictated notes
 * to the server-side Gemini proxy, caches valid results by deterministic input hash,
 * and validates every response with Zod before returning.
 * @param payload Files, notes, and language to analyze.
 * @returns The validated report and whether it came from cache.
 */
export async function analyzeMedicalRecords(
  payload: AnalysisRequestPayload,
): Promise<AnalysisResponse> {
  const sanitizedPayload: AnalysisRequestPayload = {
    files: payload.files.map((file) => ({
      name: file.name,
      mimeType: file.mimeType,
      data: file.data.replace(/^data:[^,]+,/, ''),
    })),
    notes: sanitizeText(payload.notes),
    language: payload.language,
  };

  if (import.meta.env?.DEV) {
    const partSummaries = [
      ...sanitizedPayload.files.map((f) => ({
        kind: 'inlineData',
        name: f.name,
        mimeType: f.mimeType,
        sizeBytes: Math.round((f.data.length * 3) / 4),
      })),
      ...(sanitizedPayload.notes
        ? [
            {
              kind: 'text',
              mimeType: 'text/plain',
              sizeBytes: sanitizedPayload.notes.length,
            },
          ]
        : []),
      {
        kind: 'instruction',
        mimeType: 'text/plain',
        sizeBytes: GEMINI_INSTRUCTION_SUMMARY_BYTES,
      },
    ];

    console.log('[MediMitra] Preparing multimodal analysis request:', {
      partCount: partSummaries.length,
      language: sanitizedPayload.language,
      parts: partSummaries,
    });
  }

  const cacheKey = await computeInputHash(
    sanitizedPayload.files,
    sanitizedPayload.notes,
    sanitizedPayload.language,
  );

  const cached = reportCache.get(cacheKey);
  if (cached) {
    return { report: cached, fromCache: true };
  }

  let response: Response;
  try {
    response = await fetch(ANALYZE_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sanitizedPayload),
    });
  } catch {
    throw new Error(
      'Network error while connecting to MediMitra. Please check your connection and try again.',
    );
  }

  let body: unknown;
  try {
    const rawJson = await response.json();
    if (typeof rawJson === 'string') {
      body = JSON.parse(stripJsonCodeFences(rawJson));
    } else {
      body = rawJson;
    }
  } catch {
    throw new Error(
      'Received an unreadable response from the server. Please try again.',
    );
  }

  if (!response.ok) {
    const serverError =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof (body as { error: unknown }).error === 'string'
        ? sanitizeText(
            (body as { error: string }).error,
            SAFE_ERROR_MESSAGE_LENGTH,
          )
        : 'Unable to analyze your records right now. Please try again.';
    throw new Error(serverError);
  }

  const validatedReport = parseMedicalReport(body);
  reportCache.set(cacheKey, validatedReport);

  return { report: validatedReport, fromCache: false };
}
