import { z } from 'zod';
import type { MedicalReport } from '../types/medical';
import { SEVERITY_ORDER } from '../utils/constants.ts';
import { sanitizeReport } from '../utils/sanitize.ts';

function isDevEnvironment(): boolean {
  if (typeof process !== 'undefined' && process.env?.NODE_ENV) {
    return process.env.NODE_ENV !== 'production';
  }
  return false;
}

function lowercaseInput(val: unknown): unknown {
  return typeof val === 'string' ? val.trim().toLowerCase() : val;
}

const optionalCleanString = z
  .union([z.string(), z.number()])
  .nullable()
  .optional()
  .transform((val) => {
    if (val === null || val === undefined) return undefined;
    const str = String(val).trim();
    return str.length > 0 ? str : undefined;
  });

const stringWithDefault = (fallback: string) =>
  z
    .union([z.string(), z.number()])
    .nullable()
    .optional()
    .transform((val) => {
      if (val === null || val === undefined) return fallback;
      const str = String(val).trim();
      return str.length > 0 ? str : fallback;
    });

const requiredTextField = z
  .union([z.string(), z.number()])
  .transform((val) => String(val).trim())
  .refine((val) => val.length > 0, {
    message: 'Required field cannot be empty',
  });

const stringArrayWithDefault = z
  .array(z.union([z.string(), z.number()]).transform((v) => String(v)))
  .nullable()
  .optional()
  .transform((arr) => arr ?? []);

export const patientSchema = z
  .object({
    name: optionalCleanString,
    age: optionalCleanString,
    bloodGroup: optionalCleanString,
  })
  .nullable()
  .optional()
  .transform((val) => val ?? {});

export const medicineSchema = z.object({
  name: requiredTextField,
  dose: stringWithDefault('Not specified'),
  frequency: stringWithDefault('Not specified'),
  purpose: stringWithDefault('Not specified'),
});

export const labTestSchema = z.object({
  name: requiredTextField,
  value: z.union([z.string(), z.number()]).transform((val) => String(val)),
  unit: stringWithDefault(''),
  normalRange: stringWithDefault('Not specified'),
  status: z.preprocess(lowercaseInput, z.enum(['normal', 'abnormal'])),
});

export const timelineEventSchema = z.object({
  date: stringWithDefault('Unknown date'),
  type: z.preprocess(
    lowercaseInput,
    z.enum(['condition', 'test', 'prescription', 'other']).catch('other'),
  ),
  description: requiredTextField,
});

export const healthAlertSchema = z.object({
  severity: z.preprocess(lowercaseInput, z.enum(['high', 'medium', 'low'])),
  title: requiredTextField,
  explanation: requiredTextField,
  action: requiredTextField,
});

export const medicalReportSchema = z.object({
  patient: patientSchema,
  conditions: stringArrayWithDefault,
  medicines: z
    .array(medicineSchema)
    .nullable()
    .optional()
    .transform((arr) => arr ?? []),
  allergies: stringArrayWithDefault,
  tests: z
    .array(labTestSchema)
    .nullable()
    .optional()
    .transform((arr) => arr ?? []),
  timeline: z
    .array(timelineEventSchema)
    .nullable()
    .optional()
    .transform((arr) => arr ?? []),
  alerts: z
    .array(healthAlertSchema)
    .nullable()
    .optional()
    .transform((arr) => arr ?? []),
  doctorSummary: stringWithDefault(''),
  confidenceNotes: stringArrayWithDefault,
});

/**
 * Gemini structured JSON responseSchema definition matching Type enum values.
 * Kept free of @google/genai imports so client bundles remain server-isolated.
 */
export const geminiMedicalResponseSchema = {
  type: 'OBJECT',
  properties: {
    patient: {
      type: 'OBJECT',
      properties: {
        name: {
          type: 'STRING',
          description: 'Patient full name if explicitly visible.',
        },
        age: {
          type: 'STRING',
          description: 'Patient age if explicitly visible.',
        },
        bloodGroup: {
          type: 'STRING',
          description: 'Blood group (e.g., O+, B-) if explicitly stated.',
        },
      },
    },
    conditions: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description:
        'Diagnosed medical conditions explicitly mentioned in the records.',
    },
    medicines: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          dose: { type: 'STRING' },
          frequency: { type: 'STRING' },
          purpose: { type: 'STRING' },
        },
        required: ['name', 'dose', 'frequency', 'purpose'],
      },
    },
    allergies: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description: 'Known drug or food allergies explicitly recorded.',
    },
    tests: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          value: { type: 'STRING' },
          unit: { type: 'STRING' },
          normalRange: { type: 'STRING' },
          status: { type: 'STRING', enum: ['normal', 'abnormal'] },
        },
        required: ['name', 'value', 'unit', 'normalRange', 'status'],
      },
    },
    timeline: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          date: {
            type: 'STRING',
            description:
              'ISO date YYYY-MM-DD if known, else readable date or Unknown date.',
          },
          type: {
            type: 'STRING',
            enum: ['condition', 'test', 'prescription', 'other'],
          },
          description: { type: 'STRING' },
        },
        required: ['date', 'type', 'description'],
      },
    },
    alerts: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          severity: { type: 'STRING', enum: ['high', 'medium', 'low'] },
          title: { type: 'STRING' },
          explanation: { type: 'STRING' },
          action: { type: 'STRING' },
        },
        required: ['severity', 'title', 'explanation', 'action'],
      },
    },
    doctorSummary: {
      type: 'STRING',
      description: 'Concise 1-page clinical handoff summary in plain language.',
    },
    confidenceNotes: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description:
        'Notes on unclear handwriting, blurry scans, or missing context.',
    },
  },
  required: [
    'patient',
    'conditions',
    'medicines',
    'allergies',
    'tests',
    'timeline',
    'alerts',
    'doctorSummary',
    'confidenceNotes',
  ],
} as const;

function compareDatesDesc(aDate: string, bDate: string): number {
  const timeA = Date.parse(aDate);
  const timeB = Date.parse(bDate);
  const aValid = !Number.isNaN(timeA);
  const bValid = !Number.isNaN(timeB);

  if (aValid && bValid) {
    return timeB - timeA;
  }
  if (aValid) return -1;
  if (bValid) return 1;
  return aDate.localeCompare(bDate);
}

/**
 * Strips optional markdown code fences (e.g. ```json ... ```) from JSON responses.
 * @param rawText Raw Gemini response text.
 * @returns JSON text without surrounding code fences.
 */
export function stripJsonCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = /^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i.exec(trimmed);
  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }
  return trimmed;
}

/**
 * Validates raw JSON from Gemini with Zod, logs issues in development,
 * sorts alerts by severity and timeline by date, and sanitizes all text fields.
 * @param rawData Untrusted Gemini response data.
 * @returns A validated, sanitized medical report.
 */
export function parseMedicalReport(rawData: unknown): MedicalReport {
  if (
    typeof rawData !== 'object' ||
    rawData === null ||
    Array.isArray(rawData)
  ) {
    if (isDevEnvironment()) {
      console.error(
        '[MediMitra] Zod validation failed: root value is not an object',
        rawData,
      );
    }
    throw new Error('Invalid medical report format received from analyzer.');
  }

  const parsed = medicalReportSchema.safeParse(rawData);
  if (!parsed.success) {
    if (isDevEnvironment()) {
      console.error('[MediMitra] Zod validation issues:', parsed.error.issues);
    }
    throw new Error('Invalid medical report format received from analyzer.');
  }

  const data = parsed.data;
  const sortedAlerts = [...data.alerts].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );
  const sortedTimeline = [...data.timeline].sort((a, b) =>
    compareDatesDesc(a.date, b.date),
  );

  return sanitizeReport({
    ...data,
    alerts: sortedAlerts,
    timeline: sortedTimeline,
  });
}
