import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { memo } from 'react';
import { Tilt } from './Tilt';
import type { Translations } from '../i18n/en';
import type { AlertSeverity, HealthAlert } from '../types/medical';

export interface AlertCardProps {
  alert: HealthAlert;
  t: Translations['report'];
}

const SEVERITY_STYLES: Record<
  AlertSeverity,
  {
    container: string;
    labelText: string;
    iconColor: string;
    actionBox: string;
  }
> = {
  high: {
    container: 'border-[#DC2626] bg-[#FEF2F2]',
    labelText: 'text-[#991B1B]',
    iconColor: 'text-[#DC2626]',
    actionBox: 'bg-white/90 border border-red-200',
  },
  medium: {
    container: 'border-[#F97316] bg-[#FFF7ED]',
    labelText: 'text-[#9A3412]',
    iconColor: 'text-[#C2410C]',
    actionBox: 'bg-white/90 border border-orange-200',
  },
  low: {
    container: 'border-[#0F766E]/40 bg-[#F0FDFA]',
    labelText: 'text-[#0F766E]',
    iconColor: 'text-[#0F766E]',
    actionBox: 'bg-white/90 border border-teal-200',
  },
};

function SeverityIcon({
  severity,
  className,
}: {
  severity: AlertSeverity;
  className: string;
}) {
  if (severity === 'high') {
    return <ShieldAlert aria-hidden="true" className={className} />;
  }
  if (severity === 'medium') {
    return <AlertTriangle aria-hidden="true" className={className} />;
  }
  return <Info aria-hidden="true" className={className} />;
}

/**
 * Displays a Danger Check alert with explicit icon + text label (never color alone),
 * plain-language explanation, and exact next action.
 * @param props Alert details and localized labels.
 * @returns An accessible alert card.
 */
export const AlertCard = memo(function AlertCard({ alert, t }: AlertCardProps) {
  const styles = SEVERITY_STYLES[alert.severity];
  const severityLabel = t.severity[alert.severity];

  return (
    <Tilt max={4}>
      <article
        className={`slab slab-${alert.severity} rounded-3xl border p-6 space-y-4 ${styles.container}`}
      >
        <div className="flex items-center gap-2.5">
          <SeverityIcon
            severity={alert.severity}
            className={`h-6 w-6 shrink-0 ${styles.iconColor}`}
          />
          <span
            className={`text-base font-bold tracking-wide ${styles.labelText}`}
          >
            {severityLabel}
          </span>
        </div>

        <h3 className="text-2xl font-bold text-[#1C1917] leading-snug">
          {alert.title}
        </h3>

        <div className="space-y-1">
          <p className="text-base font-bold text-stone-700">{t.whatItMeans}</p>
          <p className="text-lg text-[#1C1917] leading-relaxed">
            {alert.explanation}
          </p>
        </div>

        <div className={`rounded-xl p-4 ${styles.actionBox}`}>
          <p className={`text-base font-bold ${styles.labelText}`}>
            {t.nextAction}
          </p>
          <p className="mt-1 text-lg font-semibold text-[#1C1917] leading-relaxed">
            {alert.action}
          </p>
        </div>
      </article>
    </Tilt>
  );
});
