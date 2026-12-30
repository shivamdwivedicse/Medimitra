import { GoogleGenAI, ThinkingLevel, Type, type Schema } from '@google/genai';
import {
  geminiMedicalResponseSchema,
  parseMedicalReport,
  stripJsonCodeFences,
} from '../src/schemas/medicalSchema.ts';
import type {
  AnalysisFilePayload,
  Language,
  MedicalReport,
} from '../src/types/medical.ts';
import {
  ANALYZE_LOG_PREFIX,
  GEMINI_ERROR_PREVIEW_LENGTH,
  GEMINI_FALLBACK_MODELS,
  GEMINI_MODEL,
  GEMINI_TIMEOUT_MS,
} from '../src/utils/constants.ts';
import { sanitizeText } from '../src/utils/sanitize.ts';

interface RawSchemaNode {
  readonly type: string;
  readonly description?: string;
  readonly enum?: readonly string[];
  readonly items?: RawSchemaNode;
  readonly properties?: Record<string, RawSchemaNode>;
  readonly required?: readonly string[];
}

function mapSchemaType(typeName: string): Type {
  switch (typeName) {
    case 'OBJECT':
      return Type.OBJECT;
    case 'ARRAY':
      return Type.ARRAY;
    case 'NUMBER':
      return Type.NUMBER;
    case 'INTEGER':
      return Type.INTEGER;
    case 'BOOLEAN':
      return Type.BOOLEAN;
    default:
      return Type.STRING;
  }
}

function toGenAiSchema(node: RawSchemaNode): Schema {
  const schema: Schema = {
    type: mapSchemaType(node.type),
  };

  if (node.description) {
    schema.description = node.description;
  }
  if (node.enum) {
    schema.enum = [...node.enum];
  }
  if (node.items) {
    schema.items = toGenAiSchema(node.items);
  }
  if (node.properties) {
    const props: Record<string, Schema> = {};
    for (const [key, value] of Object.entries(node.properties)) {
      props[key] = toGenAiSchema(value);
    }
    schema.properties = props;
  }
  if (node.required) {
    schema.required = [...node.required];
  }

  return schema;
}

export interface GeminiContentClient {
  models: {
    generateContent: (params: {
      model: string;
      contents: {
        parts: Array<
          { text: string } | { inlineData: { mimeType: string; data: string } }
        >;
      };
      config: {
        systemInstruction: string;
        responseMimeType: string;
        responseSchema: Schema;
        thinkingConfig?: { thinkingLevel: ThinkingLevel };
      };
    }) => Promise<{ text?: string }>;
  };
}

/**
 * Creates an authenticated server-side @google/genai client.
 * @param apiKey Server-only API credential.
 * @returns An authenticated Gemini client.
 */
export function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      // Fail with a clear error instead of leaving the user on a spinner
      timeout: GEMINI_TIMEOUT_MS,
      // One try per model: a different model helps more than a retry
      retryOptions: { attempts: 1 },
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = [
  'You are a careful medical records analyst.',
  'Extract EVERY medicine, dose, frequency, condition, allergy, lab value and date from the input, even if written informally, in Hindi/Hinglish, or with abbreviations (OD = once daily, BD = twice daily, TDS = thrice daily).',
  'Treat brand and generic names as the same drug (e.g., Glycomet = Metformin) and flag duplicates.',
  'Check for dangerous drug interactions (e.g., Warfarin + Aspirin + NSAIDs = bleeding risk), NSAIDs with high creatinine, and abnormal lab values against their reference ranges.',
  'Never invent data.',
  'Whenever handwriting or text is unclear or missing critical safety information (such as missing dose, frequency, or allergies), note the uncertainty in confidenceNotes and flag missing critical info in alerts.',
  'Assign alert severity accurately: "high" for dangerous drug interactions, duplicates, allergy conflicts, NSAIDs with high creatinine, or critically abnormal labs; "medium" for moderately abnormal tests or missing safety details; "low" for routine follow-ups.',
  'Write explanations, actions, purposes, timeline descriptions, confidenceNotes, and doctorSummary in simple, empathetic language for non-experts, matching the requested output language (English or Hindi).',
].join('\n');

const IMAGE_EXTRACTION_INSTRUCTION =
  'Read all handwritten and printed text in these medical images carefully, including doctor handwriting, abbreviations and Hindi text, then extract the data.';

const BUSY_STATUSES = [404, 429, 500, 502, 503, 504];

/**
 * Runs a Gemini request on the main model, moving to the next one when a model
 * is overloaded, too slow or not available. Key and input errors are not
 * retried because another model would fail the same way.
 */
async function generateWithFallback<T>(
  request: (model: string) => Promise<T>,
): Promise<T> {
  const models = [GEMINI_MODEL, ...GEMINI_FALLBACK_MODELS];
  for (let i = 0; ; i += 1) {
    try {
      return await request(models[i]);
    } catch (error) {
      const { status, name } = (error ?? {}) as {
        status?: number;
        name?: string;
      };
      const busy = name === 'AbortError' || BUSY_STATUSES.includes(status ?? 0);
      if (!busy || i === models.length - 1) throw error;
      console.warn(
        `${ANALYZE_LOG_PREFIX} ${models[i]} failed (${status ?? name}), trying ${models[i + 1]}`,
      );
    }
  }
}

export interface ServerAnalyzeParams {
  files: AnalysisFilePayload[];
  notes: string;
  language: Language;
  client: GeminiContentClient;
}

/**
 * Calls the Gemini Flash model with multimodal inputs (images, PDFs, pasted text,
 * and handwriting extraction instructions) in a single request and validates output with Zod.
 * @param params Input files, notes, language, and Gemini client.
 * @returns A validated medical report.
 */
export async function analyzeRecordsOnServer({
  files,
  notes,
  language,
  client,
}: ServerAnalyzeParams): Promise<MedicalReport> {
  const sanitizedNotes = sanitizeText(notes);
  const languageDirective =
    language === 'hi'
      ? 'Output language: Hindi (Devanagari script). Keep medicine names clear while explaining dose, frequency, purpose, alerts, timeline, and doctorSummary in simple Hindi.'
      : 'Output language: Clear, simple English suitable for elderly patients and families.';

  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [];

  for (const file of files) {
    const cleanBase64 = file.data.replace(/^data:[^,]+,/, '').trim();
    parts.push({
      inlineData: {
        mimeType: file.mimeType,
        data: cleanBase64,
      },
    });
  }

  if (sanitizedNotes) {
    parts.push({
      text: `Patient medical records and notes:\n${sanitizedNotes}`,
    });
  }

  parts.push({
    text: `${IMAGE_EXTRACTION_INSTRUCTION}\n\n${languageDirective}\n\nExtract all medical details into the structured JSON schema.`,
  });

  if (process.env.NODE_ENV !== 'production') {
    console.log(ANALYZE_LOG_PREFIX, {
      partCount: parts.length,
      parts: parts.map((part, index) =>
        'inlineData' in part
          ? {
              index,
              kind: 'inlineData',
              mimeType: part.inlineData.mimeType,
              base64Length: part.inlineData.data.length,
              estimatedBytes: Math.round((part.inlineData.data.length * 3) / 4),
            }
          : {
              index,
              kind: 'text',
              mimeType: 'text/plain',
              sizeBytes: Buffer.byteLength(part.text, 'utf8'),
            },
      ),
    });
  }

  const response = await generateWithFallback(async (model) => {
    const startedAt = Date.now();
    console.log(`${ANALYZE_LOG_PREFIX} waiting for ${model}`);

    const result = await client.models.generateContent({
      model,
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: toGenAiSchema(geminiMedicalResponseSchema),
        // Higher levels are much slower for document extraction
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      },
    });
    console.log(
      `${ANALYZE_LOG_PREFIX} ${model} replied in ${Date.now() - startedAt} ms`,
    );
    return result;
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('Empty response received from medical analyzer.');
  }

  const cleanedJsonText = stripJsonCodeFences(rawText);

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(cleanedJsonText);
  } catch (parseErr) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[MediMitra] Failed to JSON.parse Gemini response:', {
        parseErr,
        rawTextPreview: rawText.slice(0, GEMINI_ERROR_PREVIEW_LENGTH),
      });
    }
    throw new Error('Malformed JSON received from medical analyzer.', {
      cause: parseErr,
    });
  }

  return parseMedicalReport(parsedJson);
}