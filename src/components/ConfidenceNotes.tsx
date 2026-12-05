import { FileWarning } from 'lucide-react';

interface ConfidenceNotesProps {
  title: string;
  notes: string[];
}

/**
 * Shows extraction uncertainties so users can verify unclear records.
 * @param props Section title and uncertainty notes.
 * @returns The confidence-notes section or null when no notes exist.
 */
export function ConfidenceNotes({ title, notes }: ConfidenceNotesProps) {
  if (notes.length === 0) return null;

  return (
    <section
      aria-labelledby="confidence-notes-heading"
      className="rounded-2xl border border-[#F97316] bg-[#FFF7ED] p-6 shadow-sm space-y-3"
    >
      <div className="flex items-center gap-2.5">
        <FileWarning
          aria-hidden="true"
          className="h-6 w-6 shrink-0 text-[#C2410C]"
        />
        <h2
          id="confidence-notes-heading"
          className="text-xl font-bold text-[#9A3412]"
        >
          {title}
        </h2>
      </div>
      <ul className="space-y-2 text-lg text-[#1C1917] leading-relaxed">
        {notes.map((note, idx) => (
          <li key={`${note}-${idx}`}>• {note}</li>
        ))}
      </ul>
    </section>
  );
}
