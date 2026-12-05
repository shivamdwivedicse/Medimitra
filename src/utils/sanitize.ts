import type { MedicalReport } from '../types/medical';
import { MAX_NOTES_LENGTH } from './constants.ts';

const HTML_TAG_REGEX = /<[^>]*>/g;
const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const DANGEROUS_URI_REGEX = /(?:javascript|vbscript|data:text\/html)\s*:/gi;

/**
 * Sanitizes untrusted text by removing HTML tags, control characters,
 * dangerous URI schemes, and enforcing a maximum length.
 */
export function sanitizeText(
  input: string,
  maxLength: number = MAX_NOTES_LENGTH,
): string {
  if (typeof input !== 'string') {
    return '';
  }

  const cleaned = input
    .replace(CONTROL_CHAR_REGEX, '')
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
 */
export function sanitizeFileName(name: string): string {
  if (typeof name !== 'string' || !name.trim()) {
    return 'record';
  }

  const baseName = name.split(/[/\\]/).pop() ?? 'record';
  const cleaned = baseName
    .replace(CONTROL_CHAR_REGEX, '')
    .replace(/[<>:"|?*]/g, '_')
    .replace(/\.{2,}/g, '.')
    .trim();

  return cleaned.slice(0, 120) || 'record';
}

/**
 * Sanitizes every string field in a validated MedicalReport object.
 */
export function sanitizeReport(report: MedicalReport): MedicalReport {
  return {
    patient: {
      name: report.patient.name
        ? sanitizeText(report.patient.name, 120)
        : undefined,
      age: report.patient.age
        ? sanitizeText(report.patient.age, 40)
        : undefined,
      bloodGroup: report.patient.bloodGroup
        ? sanitizeText(report.patient.bloodGroup, 20)
        : undefined,
    },
    conditions: report.conditions
      .map((item) => sanitizeText(item, 200))
      .filter(Boolean),
    medicines: report.medicines.map((med) => ({
      name: sanitizeText(med.name, 160),
      dose: sanitizeText(med.dose, 120),
      frequency: sanitizeText(med.frequency, 160),
      purpose: sanitizeText(med.purpose, 240),
    })),
    allergies: report.allergies
      .map((item) => sanitizeText(item, 200))
      .filter(Boolean),
    tests: report.tests.map((test) => ({
      name: sanitizeText(test.name, 160),
      value: sanitizeText(test.value, 80),
      unit: sanitizeText(test.unit, 60),
      normalRange: sanitizeText(test.normalRange, 120),
      status: test.status,
    })),
    timeline: report.timeline.map((event) => ({
      date: sanitizeText(event.date, 60),
      type: event.type,
      description: sanitizeText(event.description, 400),
    })),
    alerts: report.alerts.map((alert) => ({
      severity: alert.severity,
      title: sanitizeText(alert.title, 180),
      explanation: sanitizeText(alert.explanation, 500),
      action: sanitizeText(alert.action, 400),
    })),
    doctorSummary: sanitizeText(report.doctorSummary, 3000),
    confidenceNotes: report.confidenceNotes
      .map((note) => sanitizeText(note, 300))
      .filter(Boolean),
  };
}

/**
 * Converts unknown errors into safe, user-friendly text without exposing stack traces.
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
      return sanitizeText(error.message, 240) || fallback;
    }
  }
  return fallback;
}
