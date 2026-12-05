import { ShieldCheck } from 'lucide-react';
import { AlertCard } from './AlertCard';
import type { Translations } from '../i18n/en';
import type { HealthAlert } from '../types/medical';

interface AlertsSectionProps {
  alerts: HealthAlert[];
  t: Translations['report'];
}

/**
 * Renders severity-ranked danger checks or the existing no-alert message.
 * @param props Alert items and localized report copy.
 * @returns The danger-check section.
 */
export function AlertsSection({ alerts, t }: AlertsSectionProps) {
  return (
    <section aria-labelledby="danger-checks-heading" className="space-y-5">
      <h2
        id="danger-checks-heading"
        className="text-3xl font-extrabold text-[#1C1917]"
      >
        {t.alertsTitle}
      </h2>

      {alerts.length > 0 ? (
        <div className="grid grid-cols-1 gap-5">
          {alerts.map((alert, idx) => (
            <AlertCard
              key={`${alert.severity}-${alert.title}-${idx}`}
              alert={alert}
              t={t}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-teal-200 bg-[#F0FDFA] p-6 flex items-start gap-4">
          <ShieldCheck
            aria-hidden="true"
            className="h-7 w-7 shrink-0 text-[#0F766E] mt-0.5"
          />
          <div>
            <h3 className="text-xl font-bold text-[#1C1917]">
              {t.noAlertsTitle}
            </h3>
            <p className="mt-1 text-lg text-stone-700">
              {t.noAlertsDescription}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
