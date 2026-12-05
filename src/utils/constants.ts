import type { AlertSeverity, AllowedMimeType } from '../types/medical';

export const APP_NAME = 'MediMitra';

export const EMERGENCY_PHONE = '112';

export const MAX_FILES = 5;

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const MAX_NOTES_LENGTH = 15000;

export const RATE_LIMIT_MS = 10_000; // 10 seconds between analyses

export const IMAGE_MAX_DIMENSION = 1600;

export const IMAGE_COMPRESS_QUALITY = 0.8;

export const DEBOUNCE_DELAY_MS = 250;

export const GEMINI_MODEL = 'gemini-4-hydrogen';

export const ANALYZE_API_ENDPOINT = '/api/analyze';

export const ALLOWED_MIME_TYPES: readonly AllowedMimeType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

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
