import { FileText, Trash2, UploadCloud } from 'lucide-react';
import React, { memo, useRef, useState } from 'react';
import type { Translations } from '../i18n/en';
import type { UploadedRecordFile } from '../types/medical';

export interface UploadZoneProps {
  files: UploadedRecordFile[];
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
  t: Translations['upload'];
  disabled?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Accessible drag-and-drop and file-picker upload zone for medical images and PDFs.
 */
export const UploadZone = memo(function UploadZone({
  files,
  onFilesSelected,
  onRemoveFile,
  t,
  disabled = false,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files ? Array.from(event.target.files) : [];
    if (selected.length > 0) {
      onFilesSelected(selected);
    }
    event.target.value = '';
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const dropped = Array.from(event.dataTransfer.files);
    if (dropped.length > 0) {
      onFilesSelected(dropped);
    }
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-6 sm:p-10 text-center transition-colors ${
          isDragging
            ? 'border-[#0F766E] bg-[#F0FDFA]'
            : 'border-stone-300 bg-white hover:border-[#0F766E]/70'
        }`}
      >
        <UploadCloud
          aria-hidden="true"
          className="mx-auto h-12 w-12 text-[#0F766E]"
        />
        <label
          htmlFor="medical-file-input"
          className="mt-4 block text-xl font-bold text-[#1C1917] cursor-pointer"
        >
          {t.dropzoneTitle}
        </label>
        <p className="mt-2 text-lg text-stone-600">{t.dropzoneHint}</p>

        <input
          ref={inputRef}
          id="medical-file-input"
          type="file"
          multiple
          disabled={disabled}
          accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleFileChange}
          className="sr-only"
        />

        <div className="mt-6">
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="min-h-[48px] px-7 py-3 rounded-xl bg-stone-900 text-white text-lg font-semibold hover:bg-stone-800 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.chooseFiles}
          </button>
        </div>
      </div>

      {files.length > 0 && (
        <div aria-label={t.uploadedFilesLabel} className="space-y-3">
          <h3 className="text-lg font-bold text-[#1C1917]">
            {t.uploadedFilesLabel} ({files.length}/5)
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {files.map((file, index) => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {file.previewUrl ? (
                    <img
                      src={file.previewUrl}
                      alt={`${t.previewAltPrefix} ${index + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-xl object-cover border border-stone-200 shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-xl bg-[#F0FDFA] border border-teal-200 flex items-center justify-center shrink-0">
                      <FileText
                        aria-hidden="true"
                        className="h-7 w-7 text-[#0F766E]"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1C1917] truncate">
                      {file.name}
                    </p>
                    <p className="text-base text-stone-600 tabular-nums">
                      {formatFileSize(file.size)} ·{' '}
                      {file.mimeType === 'application/pdf'
                        ? t.pdfBadge
                        : file.mimeType.replace('image/', '').toUpperCase()}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRemoveFile(file.id)}
                  aria-label={`${t.removeFile} ${file.name}`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-600 hover:text-[#DC2626] hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 aria-hidden="true" className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
});
