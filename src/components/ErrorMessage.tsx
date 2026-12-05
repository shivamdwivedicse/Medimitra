import { AlertCircle, X } from 'lucide-react';
import { memo } from 'react';

export interface ErrorMessageProps {
  message: string | null;
  dismissLabel: string;
  onDismiss: () => void;
}

/**
 * Accessible alert banner for displaying safe, user-friendly error messages.
 * @param props Error content, dismiss label, and dismiss action.
 * @returns An accessible error banner or null when no error exists.
 */
export const ErrorMessage = memo(function ErrorMessage({
  message,
  dismissLabel,
  onDismiss,
}: ErrorMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-4 rounded-2xl border border-[#DC2626] bg-[#FEF2F2] p-5 text-[#1C1917] shadow-sm"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          aria-hidden="true"
          className="h-6 w-6 shrink-0 text-[#DC2626] mt-0.5"
        />
        <p className="text-lg font-medium leading-relaxed text-[#991B1B]">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={dismissLabel}
        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#991B1B] hover:bg-red-100 transition-colors shrink-0 cursor-pointer"
      >
        <X aria-hidden="true" className="h-5 w-5" />
      </button>
    </div>
  );
});
