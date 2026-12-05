import { FileText, Trash2 } from 'lucide-react';
import type { Translations } from '../i18n/en';
import type { UploadedRecordFile } from '../types/medical';
import { BYTES_PER_KILOBYTE, BYTES_PER_MEGABYTE } from '../utils/constants';

interface UploadedFileItemProps {
  file: UploadedRecordFile;
  index: number;
  t: Translations['upload'];
  disabled: boolean;
  onRemove: (id: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < BYTES_PER_KILOBYTE) return `${bytes} B`;
  if (bytes < BYTES_PER_MEGABYTE) {
    return `${Math.round(bytes / BYTES_PER_KILOBYTE)} KB`;
  }
  return `${(bytes / BYTES_PER_MEGABYTE).toFixed(1)} MB`;
}

/**
 * Renders one uploaded record with its preview, metadata, and remove action.
 * @param props File details, translated labels, and remove action.
 * @returns A list item describing the uploaded file.
 */
export function UploadedFileItem({
  file,
  index,
  t,
  disabled,
  onRemove,
}: UploadedFileItemProps) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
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
            <FileText aria-hidden="true" className="h-7 w-7 text-[#0F766E]" />
          </div>
        )}
        <div className="min-w-0">
          <p className="font-semibold text-[#1C1917] truncate">{file.name}</p>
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
        onClick={() => onRemove(file.id)}
        aria-label={`${t.removeFile} ${file.name}`}
        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-600 hover:text-[#DC2626] hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
      >
        <Trash2 aria-hidden="true" className="h-5 w-5" />
      </button>
    </li>
  );
}
