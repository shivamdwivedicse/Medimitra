import type { AlertSeverity, AllowedMimeType } from '../types/medical';

export const APP_NAME = 'MediMitra';

export const EMERGENCY_PHONE = '112';

export const MAX_FILES = 5;

export const MAX_FILE_SIZE_MEGABYTES = 5;

export const BYTES_PER_KILOBYTE = 1024;

export const BYTES_PER_MEGABYTE = BYTES_PER_KILOBYTE * BYTES_PER_KILOBYTE;

export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MEGABYTES * BYTES_PER_MEGABYTE;

export const MAX_FILE_NAME_LENGTH = 200;

export const ERROR_FILE_NAME_LENGTH = 80;

export const MAX_NOTES_LENGTH = 15000;

export const RATE_LIMIT_MS = 10_000; // 10 seconds between analyses

export const IMAGE_MAX_DIMENSION = 1600;

export const IMAGE_DECODE_TIMEOUT_MS = 5000;

export const IMAGE_COMPRESS_QUALITY = 0.8;

export const DEBOUNCE_DELAY_MS = 250;

export const LOADING_STEP_INTERVAL_MS = 2200;

export const GEMINI_ERROR_PREVIEW_LENGTH = 500;

export const GEMINI_INSTRUCTION_SUMMARY_BYTES = 150;

export const SAFE_ERROR_MESSAGE_LENGTH = 240;

export const SPEECH_RATE = 0.92;

export const SPEECH_PITCH = 1;

export const MIN_FILE_NAME_LENGTH = 1;

export const FILE_HASH_SAMPLE_LENGTH = 128;

export const FNV1A_OFFSET_BASIS = 2166136261;

export const FNV1A_PRIME = 16777619;

export const FNV1A_PREFIX = 'fnv1a_';

export const SANITIZE_LIMITS = {
  fileName: 120,
  patientName: 120,
  patientAge: 40,
  bloodGroup: 20,
  condition: 200,
  medicineName: 160,
  medicineDose: 120,
  medicineFrequency: 160,
  medicinePurpose: 240,
  allergy: 200,
  testName: 160,
  testValue: 80,
  testUnit: 60,
  testNormalRange: 120,
  timelineDate: 60,
  timelineDescription: 400,
  alertTitle: 180,
  alertExplanation: 500,
  alertAction: 400,
  doctorSummary: 3000,
  confidenceNote: 300,
} as const;

export const CLIENT_ERROR_TEXT = {
  fileTooLarge: `File exceeds the ${MAX_FILE_SIZE_MEGABYTES} MB limit. Please choose a smaller file.`,
} as const;

export const GEMINI_MODEL = 'gemini-4-hydrogen';

/** Tried in order when the model before is busy, slow or unavailable. */
export const GEMINI_FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
];

export const GEMINI_TIMEOUT_MS = 45_000;

export const ANALYZE_API_ENDPOINT = '/api/analyze';

export const ANALYZE_JSON_BODY_LIMIT = '35mb';

export const ANALYZE_DEFAULT_PORT = 3000;

export const GEMINI_API_KEY_ENV = 'GEMINI_API_KEY';

export const ANALYZE_INVALID_REQUEST_MESSAGE =
  'Invalid request data. Please check your uploaded files and notes.';

export const ANALYZE_MISSING_INPUT_MESSAGE =
  'Please upload at least one file or enter your medical notes.';

export const ANALYZE_API_KEY_MISSING_MESSAGE =
  'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.';

export const ANALYZE_FILE_TOO_LARGE_MESSAGE = `exceeds the ${MAX_FILE_SIZE_MEGABYTES} MB size limit.`;

export const ANALYZE_INVALID_REPORT_MESSAGE =
  'Could not verify the extracted medical report safely. Please try again with clearer images or notes.';

export const ANALYZE_FAILURE_MESSAGE =
  'Unable to analyze medical records right now. Please try again shortly.';

export const ANALYZE_ERROR_LOG_PREFIX = '[MediMitra] /api/analyze error:';

export const ANALYZE_LOG_PREFIX =
  '[MediMitra] Sending Gemini multimodal request:';

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const satisfies readonly AllowedMimeType[];

export const ALLOWED_EXTENSIONS: readonly string[] = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.pdf',
] as const;

export const MIME_TO_EXTENSIONS: Record<AllowedMimeType, readonly string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};

export const SEVERITY_ORDER: Record<AlertSeverity, number> = {
  high: 0,
  medium: 1,
  low: 2,
};