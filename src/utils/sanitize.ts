import type { MedicalReport } from '../types/medical';
import {
  MAX_NOTES_LENGTH,
  SAFE_ERROR_MESSAGE_LENGTH,
  SANITIZE_LIMITS,
} from './constants.ts';

const HTML_TAG_REGEX = /<[^>]*>/g;
const DANGEROUS_URI_REGEX = /(?:javascript|vbscript|data:text\/html)\s*:/gi;

function removeControlCharacters(value: string): string {
  return value
    .split('')
    .filter((character) => {
      const code = character.charCodeAt(0);
      return !(
        (code >= 0 && code <= 8) ||
        code === 11 ||
        code === 12 ||
        (code >= 14 && code <= 31) ||
        code === 127
      );
    })
    .join('');
}

/**
 * Sanitizes untrusted text by removing HTML tags, control characters,
 * dangerous URI schemes, and enforcing a maximum length.
 * @param input Untrusted text.
 * @param maxLength Maximum output length.
 * @returns Sanitized text.
 */
export function sanitizeText(
  input: string,
  maxLength: number = MAX_NOTES_LENGTH,
): string {
  if (typeof input !== 'string') {
    return '';
  }

  const cleaned = removeControlCharacters(input)
    .replace(HTML_TAG_REGEX, '')
    .replace(DANGEROUS_URI_REGEX, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (cleaned.length > maxLength) {
    return cleaned.slice(0, maxLength).trim();
  }

  return cleaned;
}

/**
 * Sanitizes an uploaded file name to strip directory traversal and unsafe characters.
 * @param name Original file name.
 * @returns A safe, bounded file name.
 */
export function sanitizeFileName(name: string): string {
  if (typeof name !== 'string' || !name.trim()) {
    return 'record';
  }

  const baseName = name.split(/[/\\]/).pop() ?? 'record';
  const cleaned = removeControlCharacters(baseName)
    .replace(/[<>:"|?*]/g, '_')
    .replace(/\.{2,}/g, '.')
    .trim();

  return cleaned.slice(0, SANITIZE_LIMITS.fileName) || 'record';
}

/**
 * Sanitizes every string field in a validated MedicalReport object.
 * @param report Validated report data.
 * @returns A report with sanitized text fields.
 */
export function sanitizeReport(report: MedicalReport): MedicalReport {
  return {
    patient: {
      name: report.patient.name
        ? sanitizeText(report.patient.name, SANITIZE_LIMITS.patientName)
        : undefined,
      age: report.patient.age
        ? sanitizeText(report.patient.age, SANITIZE_LIMITS.patientAge)
        : undefined,
      bloodGroup: report.patient.bloodGroup
        ? sanitizeText(report.patient.bloodGroup, SANITIZE_LIMITS.bloodGroup)
        : undefined,
    },
    conditions: report.conditions
      .map((item) => sanitizeText(item, SANITIZE_LIMITS.condition))
      .filter(Boolean),
    medicines: report.medicines.map((med) => ({
      name: sanitizeText(med.name, SANITIZE_LIMITS.medicineName),
      dose: sanitizeText(med.dose, SANITIZE_LIMITS.medicineDose),
      frequency: sanitizeText(med.frequency, SANITIZE_LIMITS.medicineFrequency),
      purpose: sanitizeText(med.purpose, SANITIZE_LIMITS.medicinePurpose),
    })),
    allergies: report.allergies
      .map((item) => sanitizeText(item, SANITIZE_LIMITS.allergy))
      .filter(Boolean),
    tests: report.tests.map((test) => ({
      name: sanitizeText(test.name, SANITIZE_LIMITS.testName),
      value: sanitizeText(test.value, SANITIZE_LIMITS.testValue),
      unit: sanitizeText(test.unit, SANITIZE_LIMITS.testUnit),
      normalRange: sanitizeText(
        test.normalRange,
        SANITIZE_LIMITS.testNormalRange,
      ),
      status: test.status,
    })),
    timeline: report.timeline.map((event) => ({
      date: sanitizeText(event.date, SANITIZE_LIMITS.timelineDate),
      type: event.type,
      description: sanitizeText(
        event.description,
        SANITIZE_LIMITS.timelineDescription,
      ),
    })),
    alerts: report.alerts.map((alert) => ({
      severity: alert.severity,
      title: sanitizeText(alert.title, SANITIZE_LIMITS.alertTitle),
      explanation: sanitizeText(
        alert.explanation,
        SANITIZE_LIMITS.alertExplanation,
      ),
      action: sanitizeText(alert.action, SANITIZE_LIMITS.alertAction),
    })),
    doctorSummary: sanitizeText(
      report.doctorSummary,
      SANITIZE_LIMITS.doctorSummary,
    ),
    confidenceNotes: report.confidenceNotes
      .map((note) => sanitizeText(note, SANITIZE_LIMITS.confidenceNote))
      .filter(Boolean),
  };
}

/**
 * Converts unknown errors into safe, user-friendly text without exposing stack traces.
 * @param error Error value to inspect.
 * @param fallback Safe fallback message.
 * @returns A safe user-facing message.
 */
export function toSafeErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('rate limit') || msg.includes('wait')) {
      return error.message;
    }
    if (msg.includes('network') || msg.includes('failed to fetch')) {
      return fallback;
    }
    if (
      msg.includes('invalid') ||
      msg.includes('upload') ||
      msg.includes('large') ||
      msg.includes('api key') ||
      msg.includes('could not verify') ||
      msg.includes('unable to analyze') ||
      msg.includes('network error') ||
      msg.includes('unreadable response') ||
      msg.includes("couldn't read") ||
      msg.includes('try a sharper')
    ) {
      return sanitizeText(error.message, SAFE_ERROR_MESSAGE_LENGTH) || fallback;
    }
  }
  return fallback;
}
