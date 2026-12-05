import type {
  AllowedMimeType,
  AnalysisFilePayload,
  FileBatchValidationResult,
  Language,
  ValidationResult,
} from '../types/medical';
import {
  ALLOWED_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  FILE_HASH_SAMPLE_LENGTH,
  FNV1A_OFFSET_BASIS,
  FNV1A_PREFIX,
  FNV1A_PRIME,
  MAX_FILES,
  MAX_FILE_SIZE_BYTES,
  MIME_TO_EXTENSIONS,
  CLIENT_ERROR_TEXT,
} from './constants';

/**
 * Extracts the lowercase file extension including the leading dot.
 * @param fileName File name to inspect.
 * @returns Lowercase extension or an empty string.
 */
export function getFileExtension(fileName: string): string {
  const trimmed = fileName.trim().toLowerCase();
  const lastDot = trimmed.lastIndexOf('.');
  if (lastDot <= 0) {
    return '';
  }
  return trimmed.slice(lastDot);
}

/**
 * Checks whether a MIME type is in the allowed list.
 * @param mime MIME type to check.
 * @returns Whether the MIME type is supported.
 */
export function isAllowedMimeType(mime: string): mime is AllowedMimeType {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mime.toLowerCase());
}

/**
 * Validates file type by checking both MIME type and file extension,
 * and confirming the extension matches the declared MIME type.
 * @param file File name and declared MIME type.
 * @returns File-type validation result.
 */
export function validateFileType(
  file: Pick<File, 'name' | 'type'>,
): ValidationResult {
  const ext = getFileExtension(file.name);
  const mime = file.type.toLowerCase();

  if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      errorKey: 'invalidFileType',
      errorMessage:
        'Unsupported file format. Please upload JPG, PNG, WebP images, or PDF files only.',
    };
  }

  if (!isAllowedMimeType(mime)) {
    return {
      valid: false,
      errorKey: 'invalidFileType',
      errorMessage:
        'Unsupported file type. Please upload JPG, PNG, WebP images, or PDF files only.',
    };
  }

  const expectedExtensions = MIME_TO_EXTENSIONS[mime];
  if (!expectedExtensions.includes(ext)) {
    return {
      valid: false,
      errorKey: 'invalidFileType',
      errorMessage:
        'File extension does not match its content type. Please check the file and try again.',
    };
  }

  return { valid: true };
}

/**
 * Validates that file size is greater than 0 and does not exceed 5 MB.
 * @param file File size to check.
 * @returns File-size validation result.
 */
export function validateFileSize(file: Pick<File, 'size'>): ValidationResult {
  if (file.size <= 0) {
    return {
      valid: false,
      errorKey: 'fileEmpty',
      errorMessage: 'The selected file is empty.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      errorKey: 'fileTooLarge',
      errorMessage: CLIENT_ERROR_TEXT.fileTooLarge,
    };
  }

  return { valid: true };
}

/**
 * Runs complete type and size validation on a single file.
 * @param file File metadata to validate.
 * @returns File validation result.
 */
export function validateFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
): ValidationResult {
  const typeCheck = validateFileType(file);
  if (!typeCheck.valid) {
    return typeCheck;
  }

  return validateFileSize(file);
}

/**
 * Validates a batch of incoming files against existing count, max file count (5),
 * and individual file rules.
 * @param incomingFiles New files selected by the user.
 * @param existingCount Number of files already selected.
 * @returns Accepted files and validation messages.
 */
export function validateFileList(
  incomingFiles: File[],
  existingCount: number,
): FileBatchValidationResult {
  const accepted: File[] = [];
  const errors: string[] = [];
  let remainingSlots = Math.max(0, MAX_FILES - existingCount);

  for (const file of incomingFiles) {
    if (remainingSlots <= 0) {
      errors.push(
        `Maximum ${MAX_FILES} files allowed. "${file.name}" was not added.`,
      );
      continue;
    }

    const result = validateFile(file);
    if (!result.valid) {
      errors.push(`${file.name}: ${result.errorMessage ?? 'Invalid file.'}`);
      continue;
    }

    accepted.push(file);
    remainingSlots -= 1;
  }

  return { accepted, errors };
}

/**
 * Ensures the user provided at least one file or non-empty text notes.
 * @param filesCount Number of selected files.
 * @param notes User-provided notes.
 * @returns Whether the analysis input is valid.
 */
export function validateAnalysisInput(
  filesCount: number,
  notes: string,
): ValidationResult {
  if (filesCount === 0 && notes.trim().length === 0) {
    return {
      valid: false,
      errorKey: 'missingInput',
      errorMessage:
        'Please upload at least one prescription/report or enter your medical notes.',
    };
  }

  return { valid: true };
}

/**
 * Computes a deterministic hash of the analysis input (files + notes + language)
 * so identical submissions can be served from the in-memory cache.
 * @param files File inputs.
 * @param notes User-provided notes.
 * @param language Output language.
 * @returns A deterministic input hash.
 */
export async function computeInputHash(
  files: AnalysisFilePayload[],
  notes: string,
  language: Language,
): Promise<string> {
  const serialized = JSON.stringify({
    language,
    notes: notes.trim(),
    files: files.map((f) => ({
      name: f.name,
      mimeType: f.mimeType,
      length: f.data.length,
      head: f.data.slice(0, FILE_HASH_SAMPLE_LENGTH),
      tail: f.data.slice(-FILE_HASH_SAMPLE_LENGTH),
    })),
  });

  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.subtle !== 'undefined'
  ) {
    const encoded = new TextEncoder().encode(serialized);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  // Deterministic FNV-1a fallback when Web Crypto subtle is unavailable
  let hash = FNV1A_OFFSET_BASIS;
  for (let i = 0; i < serialized.length; i += 1) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, FNV1A_PRIME);
  }
  return `${FNV1A_PREFIX}${(hash >>> 0).toString(16)}`;
}
