import type { AllowedMimeType, UploadedRecordFile } from '../types/medical';
import {
  IMAGE_COMPRESS_QUALITY,
  IMAGE_DECODE_TIMEOUT_MS,
  IMAGE_MAX_DIMENSION,
} from './constants';
import { sanitizeFileName } from './sanitize';

/**
 * Strips any `data:<mimeType>;base64,` prefix from a Data URL.
 * @param dataUrl Data URL or base64 content.
 * @returns The content without its data URL prefix.
 */
export function stripDataUrlPrefix(dataUrl: string): string {
  return dataUrl.replace(/^data:[^,]+,/, '');
}

/**
 * Reads a File or Blob as a Data URL using FileReader.readAsDataURL.
 * @param blob File data to read.
 * @returns A promise for the resulting Data URL.
 */
export function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = window.setTimeout(() => {
      reject(new Error('Image decode timed out.'));
    }, IMAGE_DECODE_TIMEOUT_MS);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Could not decode image file.'));
    };
    img.src = src;
  });
}

function canvasToJpegBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob !== 'function') {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
  });
}

/**
 * Compresses image files client-side to a valid JPEG Blob (max 1600px on longest
 * side, ~0.8 quality) and converts both images and PDFs to prefix-free base64
 * using FileReader.readAsDataURL.
 * @param file Validated image or PDF upload.
 * @returns Prepared file metadata and base64 content.
 */
export async function prepareUploadedFile(
  file: File,
): Promise<UploadedRecordFile> {
  const safeName = sanitizeFileName(file.name);
  const id =
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const originalDataUrl = await readBlobAsDataUrl(file);
  const mimeType = file.type as AllowedMimeType;

  if (mimeType === 'application/pdf') {
    return {
      id,
      name: safeName,
      mimeType: 'application/pdf',
      size: file.size,
      base64Data: stripDataUrlPrefix(originalDataUrl),
    };
  }

  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        id,
        name: safeName,
        mimeType,
        size: file.size,
        base64Data: stripDataUrlPrefix(originalDataUrl),
        previewUrl: originalDataUrl,
      };
    }

    const img = await loadImage(originalDataUrl);
    const scale = Math.min(
      1,
      IMAGE_MAX_DIMENSION / Math.max(img.width || 1, img.height || 1),
    );
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const jpegBlob = await canvasToJpegBlob(canvas, IMAGE_COMPRESS_QUALITY);
    if (jpegBlob && jpegBlob.size > 0) {
      const jpegDataUrl = await readBlobAsDataUrl(jpegBlob);
      return {
        id,
        name: safeName,
        mimeType: 'image/jpeg',
        size: jpegBlob.size,
        base64Data: stripDataUrlPrefix(jpegDataUrl),
        previewUrl: jpegDataUrl,
      };
    }

    const compressedDataUrl = canvas.toDataURL(
      'image/jpeg',
      IMAGE_COMPRESS_QUALITY,
    );
    const compressedBase64 = stripDataUrlPrefix(compressedDataUrl);
    const estimatedBytes = Math.round((compressedBase64.length * 3) / 4);

    return {
      id,
      name: safeName,
      mimeType: 'image/jpeg',
      size: estimatedBytes,
      base64Data: compressedBase64,
      previewUrl: compressedDataUrl,
    };
  } catch {
    return {
      id,
      name: safeName,
      mimeType,
      size: file.size,
      base64Data: stripDataUrlPrefix(originalDataUrl),
      previewUrl: originalDataUrl,
    };
  }
}
