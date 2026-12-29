import type { Translations } from '../i18n/en';
import type { MedicalReport } from '../types/medical';
import { Tilt } from './Tilt';

/**
 * At-a-glance 3D counters for the report.
 * @param props Report content and localized labels.
 * @returns A short list of counts.
 */
export function ReportStats({
  report,
  t,
}: {
  report: MedicalReport;
  t: Translations['report'];
}) {
  const stats = [
    {
      label: t.severity.high,
      value: report.alerts.filter((a) => a.severity === 'high').length,
      tone: 'stat-red',
    },
    {
      label: t.medicinesTitle,
      value: report.medicines.length,
      tone: 'stat-teal',
    },
    {
      label: t.testStatus.abnormal,
      value: report.tests.filter((x) => x.status === 'abnormal').length,
      tone: 'stat-amber',
    },
  ];

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      {stats.map((stat) => (
        <li key={stat.tone}>
          <Tilt max={14}>
            <div className={`stat ${stat.tone}`}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          </Tilt>
        </li>
      ))}
    </ul>
  );
}
