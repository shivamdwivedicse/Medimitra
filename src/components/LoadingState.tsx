import { Loader2 } from 'lucide-react';
import { memo } from 'react';

export interface LoadingStateProps {
  title: string;
  stepText: string;
}

/**
 * Polite live-region loading card showing clear analysis progress text.
 * @param props Loading title and current progress text.
 * @returns An accessible loading status.
 */
export const LoadingState = memo(function LoadingState({
  title,
  stepText,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="scan-card rounded-3xl p-6 sm:p-8"
    >
      <div className="flex items-center gap-6">
        <div aria-hidden="true" className="scanner">
          <i />
          <b />
        </div>
        <Loader2
          aria-hidden="true"
          className="h-8 w-8 shrink-0 animate-spin text-teal-200"
        />
        <div>
          <p className="text-xl font-bold text-white">{title}</p>
          <p className="mt-1 text-lg text-teal-100 font-medium">{stepText}</p>
        </div>
      </div>
    </div>
  );
});
