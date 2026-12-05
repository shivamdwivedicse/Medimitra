import { describe, expect, it } from 'vitest';
import type { MedicalReport } from '../src/types/medical';
import {
  sanitizeFileName,
  sanitizeReport,
  sanitizeText,
  toSafeErrorMessage,
} from '../src/utils/sanitize';

describe('sanitization utilities', () => {
  it('strips HTML tags, control characters, and dangerous URI schemes', () => {
    const dirty =
      '  <script>alert(1)</script>Take <b>Metformin</b> javascript:void(0)\u0000  ';
    const clean = sanitizeText(dirty);
    expect(clean).toBe('alert(1)Take Metformin void(0)');
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('javascript:');
  });

  it('truncates excessively long text safely', () => {
    const longInput = 'A'.repeat(200);
    expect(sanitizeText(longInput, 50)).toHaveLength(50);
  });

  it('strips path traversal sequences from file names', () => {
    expect(sanitizeFileName('../../etc/passwd')).toBe('passwd');
    expect(sanitizeFileName('C:\\fakepath\\prescription<1>.jpg')).toBe(
      'prescription_1_.jpg',
    );
  });

  it('sanitizes nested MedicalReport strings', () => {
    const dirtyReport: MedicalReport = {
      patient: {
        name: '<b>Ramesh</b>',
        age: '68',
        bloodGroup: 'O+',
      },
      conditions: ['<img src=x onerror=alert(1)>Diabetes'],
      medicines: [
        {
          name: 'Metformin<script>',
          dose: '500mg',
          frequency: 'Twice daily',
          purpose: 'Blood sugar control',
        },
      ],
      allergies: ['Penicillin'],
      tests: [
        {
          name: 'HbA1c',
          value: '7.4',
          unit: '%',
          normalRange: '< 5.7%',
          status: 'abnormal',
        },
      ],
      timeline: [
        {
          date: '2026-01-10',
          type: 'test',
          description: '<i>HbA1c</i> measured at 7.4%',
        },
      ],
      alerts: [
        {
          severity: 'high',
          title: 'High Blood Sugar',
          explanation: 'Value above normal range',
          action: 'Review with doctor',
        },
      ],
      doctorSummary: '<p>Patient has diabetes.</p>',
      confidenceNotes: ['<span>Handwriting slightly faded</span>'],
    };

    const sanitized = sanitizeReport(dirtyReport);
    expect(sanitized.patient.name).toBe('Ramesh');
    expect(sanitized.conditions[0]).toBe('Diabetes');
    expect(sanitized.medicines[0].name).toBe('Metformin');
    expect(sanitized.timeline[0].description).toBe('HbA1c measured at 7.4%');
    expect(sanitized.doctorSummary).toBe('Patient has diabetes.');
    expect(sanitized.confidenceNotes[0]).toBe('Handwriting slightly faded');
  });

  it('hides internal stack traces or unexpected error text behind fallback messages', () => {
    const internalError = new Error(
      'TypeError at Object.<anonymous> (/app/server.ts:44)',
    );
    const safe = toSafeErrorMessage(
      internalError,
      'Something went wrong. Please try again.',
    );
    expect(safe).toBe('Something went wrong. Please try again.');
  });
});
