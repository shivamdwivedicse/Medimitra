import { z } from 'zod';
import {
  ALLOWED_MIME_TYPES,
  MIN_FILE_NAME_LENGTH,
  MAX_FILE_NAME_LENGTH,
  MAX_FILES,
  MAX_NOTES_LENGTH,
} from '../src/utils/constants.ts';

/** Validates the request shape accepted by the analysis endpoint. */
export const analyzeRequestSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string().min(MIN_FILE_NAME_LENGTH).max(MAX_FILE_NAME_LENGTH),
        mimeType: z.enum(ALLOWED_MIME_TYPES),
        data: z.string().min(1),
      }),
    )
    .max(MAX_FILES)
    .default([]),
  notes: z.string().max(MAX_NOTES_LENGTH).default(''),
  language: z.enum(['en', 'hi']).default('en'),
});

/**
 * Estimates decoded size for a base64-encoded upload.
 * @param base64 Encoded file contents.
 * @returns The estimated decoded byte count.
 */
export function estimateBase64Bytes(base64: string): number {
  const cleaned = base64.replace(/\s+/g, '');
  return Math.floor((cleaned.length * 3) / 4);
}
