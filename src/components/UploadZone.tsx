import { UploadCloud } from 'lucide-react';
import React, { memo, useRef, useState } from 'react';
import type { Translations } from '../i18n/en';
import type { UploadedRecordFile } from '../types/medical';
import { MAX_FILES } from '../utils/constants';
import { UploadedFileItem } from './UploadedFileItem';

export interface UploadZoneProps {
  files: UploadedRecordFile[];
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
  t: Translations['upload'];
  disabled?: boolean;
}

/**
 * Accessible drag-and-drop and file-picker upload zone for medical images and PDFs.
 * @param props Selected files, upload handlers, labels, and disabled state.
 * @returns The accessible file upload control.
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
        className={`dropzone rounded-3xl border-2 border-dashed p-6 sm:p-10 text-center transition-colors ${
          isDragging
            ? 'is-dragging border-[#0F766E] bg-[#d9fbf4]'
            : 'border-stone-300 bg-white hover:border-[#0F766E]/70'
        }`}
      >
        <div aria-hidden="true" className="paper-stack">
          <i />
          <i />
          <i>
            <UploadCloud className="h-9 w-9" />
          </i>
        </div>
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
            className="btn-3d btn-ink min-h-[48px] px-7 py-3 rounded-xl text-white text-lg font-semibold disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {t.chooseFiles}
          </button>
        </div>
      </div>

      {files.length > 0 && (
        <div aria-label={t.uploadedFilesLabel} className="space-y-3">
          <h3 className="text-lg font-bold text-[#1C1917]">
            {t.uploadedFilesLabel} ({files.length}/{MAX_FILES})
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {files.map((file, index) => (
              <UploadedFileItem
                key={file.id}
                file={file}
                index={index}
                t={t}
                disabled={disabled}
                onRemove={onRemoveFile}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
});
