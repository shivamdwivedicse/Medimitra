import { FileText, FlaskConical, Pill, Stethoscope } from 'lucide-react';
import { memo } from 'react';
import type { Translations } from '../i18n/en';
import type { TimelineEvent, TimelineItemType } from '../types/medical';

export interface TimelineProps {
  events: TimelineEvent[];
  t: Translations['report'];
}

function TimelineIcon({ type }: { type: TimelineItemType }) {
  const iconClass = 'h-5 w-5 text-[#0F766E]';
  switch (type) {
    case 'condition':
      return <Stethoscope aria-hidden="true" className={iconClass} />;
    case 'test':
      return <FlaskConical aria-hidden="true" className={iconClass} />;
    case 'prescription':
      return <Pill aria-hidden="true" className={iconClass} />;
    default:
      return <FileText aria-hidden="true" className={iconClass} />;
  }
}

/**
 * Vertical chronological timeline of medical conditions, lab tests, and prescriptions.
 * @param props Timeline events and localized report labels.
 * @returns The timeline or its empty state.
 */
export const Timeline = memo(function Timeline({ events, t }: TimelineProps) {
  if (events.length === 0) {
    return (
      <p className="rounded-2xl border border-stone-200 bg-white p-6 text-lg text-stone-600">
        {t.noTimeline}
      </p>
    );
  }

  return (
    <ol className="relative space-y-6 before:absolute before:left-5 before:top-2 before:bottom-2 before:w-1 before:rounded before:bg-gradient-to-b before:from-[#2dd4bf] before:to-[#6c63ff]">
      {events.map((event, index) => (
        <li
          key={`${event.date}-${event.type}-${index}`}
          className="relative pl-14"
        >
          <span
            aria-hidden="true"
            className="absolute left-0 top-1 flex h-10 w-10 items-center justify-center coin rounded-full border border-teal-200 bg-[#F0FDFA]"
          >
            <TimelineIcon type={event.type} />
          </span>

          <div className="panel lift rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-stone-600">
              <time className="tabular-nums text-[#0F766E]">{event.date}</time>
              <span aria-hidden="true">·</span>
              <span>{t.timelineTypes[event.type]}</span>
            </div>
            <p className="mt-2 text-lg text-[#1C1917] leading-relaxed">
              {event.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
});
