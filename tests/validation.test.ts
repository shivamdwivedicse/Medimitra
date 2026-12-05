import { describe, expect, it, vi } from 'vitest';
import { MAX_FILE_SIZE_BYTES, MAX_FILES } from '../src/utils/constants';
import {
  prepareUploadedFile,
  stripDataUrlPrefix,
} from '../src/utils/imageCompress';
import {
  computeInputHash,
  validateAnalysisInput,
  validateFile,
  validateFileList,
} from '../src/utils/validation';

function makeFile(name: string, type: string, size: number): File {
  const content = new Uint8Array(Math.min(size, 64));
  const file = new File([content], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('validation utilities', () => {
  it('accepts valid JPG, PNG, WebP, and PDF files within 5 MB', () => {
    expect(validateFile(makeFile('rx.jpg', 'image/jpeg', 1024)).valid).toBe(
      true,
    );
    expect(validateFile(makeFile('scan.png', 'image/png', 2048)).valid).toBe(
      true,
    );
    expect(
      validateFile(makeFile('report.webp', 'image/webp', 4096)).valid,
    ).toBe(true);
    expect(
      validateFile(makeFile('labs.pdf', 'application/pdf', 500_000)).valid,
    ).toBe(true);
  });

  it('rejects unsupported file extensions and MIME types', () => {
    const exeResult = validateFile(
      makeFile('payload.exe', 'application/octet-stream', 1000),
    );
    expect(exeResult.valid).toBe(false);
    expect(exeResult.errorKey).toBe('invalidFileType');

    const txtResult = validateFile(makeFile('notes.txt', 'text/plain', 500));
    expect(txtResult.valid).toBe(false);
    expect(txtResult.errorKey).toBe('invalidFileType');
  });

  it('rejects files whose extension does not match their MIME type', () => {
    const spoofed = validateFile(makeFile('fake.pdf', 'image/jpeg', 1024));
    expect(spoofed.valid).toBe(false);
    expect(spoofed.errorKey).toBe('invalidFileType');
  });

  it('rejects empty files and files exceeding 5 MB', () => {
    const empty = validateFile(makeFile('empty.jpg', 'image/jpeg', 0));
    expect(empty.valid).toBe(false);
    expect(empty.errorKey).toBe('fileEmpty');

    const oversized = validateFile(
      makeFile('huge.png', 'image/png', MAX_FILE_SIZE_BYTES + 1),
    );
    expect(oversized.valid).toBe(false);
    expect(oversized.errorKey).toBe('fileTooLarge');
  });

  it('enforces the maximum file count limit of 5', () => {
    const incoming = [
      makeFile('1.jpg', 'image/jpeg', 100),
      makeFile('2.jpg', 'image/jpeg', 100),
      makeFile('3.jpg', 'image/jpeg', 100),
    ];

    const result = validateFileList(incoming, MAX_FILES - 1);
    expect(result.accepted).toHaveLength(1);
    expect(result.errors).toHaveLength(2);
  });

  it('validates that either files or notes are provided before analysis', () => {
    expect(validateAnalysisInput(0, '   ').valid).toBe(false);
    expect(validateAnalysisInput(1, '').valid).toBe(true);
    expect(validateAnalysisInput(0, 'Metformin 500mg daily').valid).toBe(true);
  });

  it('produces identical deterministic hashes for identical inputs', async () => {
    const files = [
      { name: 'rx.jpg', mimeType: 'image/jpeg' as const, data: 'abc123' },
    ];
    const hash1 = await computeInputHash(files, 'Take with water', 'en');
    const hash2 = await computeInputHash(files, 'Take with water', 'en');
    const hash3 = await computeInputHash(files, 'Take with water', 'hi');

    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);
  });

  it('strips data URL base64 prefix for images and PDFs', async () => {
    expect(stripDataUrlPrefix('data:image/jpeg;base64,/9j/4AAQSkZJRg==')).toBe(
      '/9j/4AAQSkZJRg==',
    );
    expect(stripDataUrlPrefix('data:image/png;base64,iVBORw0KGgo=')).toBe(
      'iVBORw0KGgo=',
    );
    expect(stripDataUrlPrefix('data:application/pdf;base64,JVBERi0xLjQ=')).toBe(
      'JVBERi0xLjQ=',
    );

    const pngFile = new File([new Uint8Array([137, 80, 78, 71])], 'rx.png', {
      type: 'image/png',
    });
    const prepared = await prepareUploadedFile(pngFile);
    expect(prepared.base64Data).not.toContain('data:');
    expect(prepared.base64Data).not.toContain(';base64,');
    expect(prepared.base64Data.length).toBeGreaterThan(0);

    const pdfFile = new File([new Uint8Array([37, 80, 68, 70])], 'lab.pdf', {
      type: 'application/pdf',
    });
    const preparedPdf = await prepareUploadedFile(pdfFile);
    expect(preparedPdf.mimeType).toBe('application/pdf');
    expect(preparedPdf.base64Data).not.toContain('data:');
    vi.restoreAllMocks();
  });
});
