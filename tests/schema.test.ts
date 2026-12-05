import { describe, expect, it } from 'vitest';
import {
  geminiMedicalResponseSchema,
  medicalReportSchema,
  parseMedicalReport,
  stripJsonCodeFences,
} from '../src/schemas/medicalSchema';

describe('medical schema and parser', () => {
  it('validates a complete medical report and sorts alerts by severity and timeline by date', () => {
    const raw = {
      patient: { name: 'Anita Sharma', age: '64', bloodGroup: 'B+' },
      conditions: ['Hypertension'],
      medicines: [
        {
          name: 'Amlodipine',
          dose: '5 mg',
          frequency: 'Once daily',
          purpose: 'Blood pressure control',
        },
      ],
      allergies: ['Sulfa drugs'],
      tests: [
        {
          name: 'Systolic BP',
          value: '148',
          unit: 'mmHg',
          normalRange: '90-120',
          status: 'abnormal',
        },
      ],
      timeline: [
        {
          date: '2025-11-01',
          type: 'condition',
          description: 'Diagnosed with hypertension',
        },
        {
          date: '2026-02-15',
          type: 'prescription',
          description: 'Started Amlodipine 5mg',
        },
      ],
      alerts: [
        {
          severity: 'low',
          title: 'Routine BP check',
          explanation: 'Track blood pressure weekly.',
          action: 'Keep a home log.',
        },
        {
          severity: 'high',
          title: 'Elevated blood pressure',
          explanation: 'Reading is above target.',
          action: 'Consult your doctor promptly.',
        },
        {
          severity: 'medium',
          title: 'Confirm allergy list',
          explanation: 'Verify sulfa allergy with pharmacist.',
          action: 'Tell your pharmacist before refills.',
        },
      ],
      doctorSummary: '64-year-old female on Amlodipine 5mg for hypertension.',
      confidenceNotes: ['Date on older slip was partially faded.'],
    };

    const parsed = parseMedicalReport(raw);
    expect(parsed.alerts.map((a) => a.severity)).toEqual([
      'high',
      'medium',
      'low',
    ]);
    expect(parsed.timeline[0].date).toBe('2026-02-15');
    expect(parsed.timeline[1].date).toBe('2025-11-01');
  });

  it('lowercases enum fields, coerces numbers, and defaults optional/null fields', () => {
    const raw = {
      patient: { name: 'Raju', age: 68, bloodGroup: null },
      conditions: null,
      medicines: [
        { name: 'Glycomet', dose: null, frequency: 'BD', purpose: null },
      ],
      allergies: undefined,
      tests: [
        {
          name: 'Creatinine',
          value: 2.1,
          unit: 'mg/dL',
          normalRange: null,
          status: 'ABNORMAL',
        },
      ],
      timeline: [
        { date: null, type: 'PRESCRIPTION', description: 'Started Glycomet' },
      ],
      alerts: [
        {
          severity: 'HIGH',
          title: 'High Creatinine',
          explanation: 'Kidney marker is elevated.',
          action: 'Consult doctor before taking NSAIDs.',
        },
      ],
      doctorSummary: null,
      confidenceNotes: null,
    };

    const parsed = parseMedicalReport(raw);
    expect(parsed.patient.age).toBe('68');
    expect(parsed.patient.bloodGroup).toBeUndefined();
    expect(parsed.conditions).toEqual([]);
    expect(parsed.medicines[0].dose).toBe('Not specified');
    expect(parsed.tests[0].value).toBe('2.1');
    expect(parsed.tests[0].status).toBe('abnormal');
    expect(parsed.timeline[0].type).toBe('prescription');
    expect(parsed.alerts[0].severity).toBe('high');
  });

  it('rejects invalid severity or malformed report fields', () => {
    const badData = {
      patient: {},
      conditions: [],
      medicines: [],
      allergies: [],
      tests: [],
      timeline: [],
      alerts: [
        {
          severity: 'critical',
          title: 'Invalid severity',
          explanation: 'Should fail Zod validation',
          action: 'Reject',
        },
      ],
      doctorSummary: '',
      confidenceNotes: [],
    };

    expect(medicalReportSchema.safeParse(badData).success).toBe(false);
    expect(() => parseMedicalReport(badData)).toThrow(
      'Invalid medical report format',
    );
  });

  it('strips markdown code fences cleanly', () => {
    expect(stripJsonCodeFences('```json\n{"ok":true}\n```')).toBe(
      '{"ok":true}',
    );
    expect(stripJsonCodeFences('```\n{"ok":true}\n```')).toBe('{"ok":true}');
    expect(stripJsonCodeFences('  {"ok":true}  ')).toBe('{"ok":true}');
  });

  it('exposes a complete Gemini responseSchema specification', () => {
    expect(geminiMedicalResponseSchema.type).toBe('OBJECT');
    expect(geminiMedicalResponseSchema.required).toEqual([
      'patient',
      'conditions',
      'medicines',
      'allergies',
      'tests',
      'timeline',
      'alerts',
      'doctorSummary',
      'confidenceNotes',
    ]);
  });
});
