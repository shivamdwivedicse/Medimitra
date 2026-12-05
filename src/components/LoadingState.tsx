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
      className="rounded-2xl border border-teal-200 bg-[#F0FDFA] p-6 sm:p-8 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <Loader2
          aria-hidden="true"
          className="h-8 w-8 shrink-0 animate-spin text-[#0F766E]"
        />
        <div>
          <p className="text-xl font-bold text-[#1C1917]">{title}</p>
          <p className="mt-1 text-lg text-[#0F766E] font-medium">{stepText}</p>
        </div>
      </div>
    </div>
  );
});
