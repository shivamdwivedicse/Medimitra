export type Language = 'en' | 'hi';

export type TabId = 'upload' | 'report' | 'emergency';

export type AlertSeverity = 'high' | 'medium' | 'low';

export type TestStatus = 'normal' | 'abnormal';

export type TimelineItemType = 'condition' | 'test' | 'prescription' | 'other';

export type AllowedMimeType =
  'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';

export interface PatientInfo {
  name?: string;
  age?: string;
  bloodGroup?: string;
}

export interface Medicine {
  name: string;
  dose: string;
  frequency: string;
  purpose: string;
}

export interface LabTest {
  name: string;
  value: string;
  unit: string;
  normalRange: string;
  status: TestStatus;
}

export interface TimelineEvent {
  date: string;
  type: TimelineItemType;
  description: string;
}

export interface HealthAlert {
  severity: AlertSeverity;
  title: string;
  explanation: string;
  action: string;
}

export interface MedicalReport {
  patient: PatientInfo;
  conditions: string[];
  medicines: Medicine[];
  allergies: string[];
  tests: LabTest[];
  timeline: TimelineEvent[];
  alerts: HealthAlert[];
  doctorSummary: string;
  confidenceNotes: string[];
}

export interface UploadedRecordFile {
  id: string;
  name: string;
  mimeType: AllowedMimeType;
  size: number;
  base64Data: string;
  previewUrl?: string;
}

export interface AnalysisFilePayload {
  name: string;
  mimeType: AllowedMimeType;
  data: string;
}

export interface AnalysisRequestPayload {
  files: AnalysisFilePayload[];
  notes: string;
  language: Language;
}

export interface ValidationResult {
  valid: boolean;
  errorKey?:
    | 'invalidFileType'
    | 'fileTooLarge'
    | 'fileEmpty'
    | 'tooManyFiles'
    | 'missingInput';
  errorMessage?: string;
}

export interface FileBatchValidationResult {
  accepted: File[];
  errors: string[];
}
