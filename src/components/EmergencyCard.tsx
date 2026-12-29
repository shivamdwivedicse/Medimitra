import { PhoneCall } from 'lucide-react';
import { memo } from 'react';
import { Tilt } from './Tilt';
import type { Translations } from '../i18n/en';
import type { MedicalReport } from '../types/medical';
import { EMERGENCY_PHONE } from '../utils/constants';

export interface EmergencyCardProps {
  report: MedicalReport;
  t: Translations['emergency'];
}

/**
 * Large-print Emergency Card displaying blood group, allergies, critical conditions,
 * current medicines, and a prominent Call 112 action.
 * @param props Report content and localized emergency labels.
 * @returns The emergency information card.
 */
export const EmergencyCard = memo(function EmergencyCard({
  report,
  t,
}: EmergencyCardProps) {
  const { patient, allergies, conditions, medicines } = report;

  return (
    <Tilt max={4}>
      <section
        aria-labelledby="emergency-card-heading"
        className="holo-card rounded-[2rem] border-2 border-[#DC2626] bg-white p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-200 pb-6">
          <div>
            <h2
              id="emergency-card-heading"
              className="text-3xl font-extrabold text-[#1C1917]"
            >
              {t.cardTitle}
            </h2>
            {(patient.name || patient.age) && (
              <p className="mt-2 text-xl font-semibold text-stone-700">
                {patient.name ? `${t.patientName}: ${patient.name}` : ''}
                {patient.name && patient.age ? ' · ' : ''}
                {patient.age ? `${t.age}: ${patient.age}` : ''}
              </p>
            )}
          </div>

          <a
            href={`tel:${EMERGENCY_PHONE}`}
            className="no-print pulse-call min-h-[56px] inline-flex items-center justify-center gap-3 rounded-2xl bg-[#DC2626] px-7 py-3.5 text-xl font-bold text-white shadow-sm hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
          >
            <PhoneCall aria-hidden="true" className="h-6 w-6" />
            <span>{t.callEmergency}</span>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="pop rounded-2xl bg-[#FEF2F2] border border-red-200 p-5">
            <p className="text-base font-bold text-[#991B1B]">{t.bloodGroup}</p>
            <p className="mt-2 text-4xl font-extrabold text-[#1C1917] tabular-nums">
              {patient.bloodGroup || t.notSpecified}
            </p>
          </div>

          <div className="pop rounded-2xl bg-[#FFF7ED] border border-orange-200 p-5">
            <p className="text-base font-bold text-[#9A3412]">{t.allergies}</p>
            {allergies.length > 0 ? (
              <ul className="mt-2 space-y-1 text-2xl font-bold text-[#1C1917]">
                {allergies.map((allergy, idx) => (
                  <li key={`${allergy}-${idx}`}>{allergy}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-2xl font-bold text-[#1C1917]">
                {t.noneRecorded}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-stone-50 border border-stone-200 p-5">
            <p className="text-base font-bold text-stone-700">{t.conditions}</p>
            {conditions.length > 0 ? (
              <ul className="mt-2 space-y-2 text-xl font-bold text-[#1C1917]">
                {conditions.map((condition, idx) => (
                  <li key={`${condition}-${idx}`}>• {condition}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xl text-stone-600">{t.noneRecorded}</p>
            )}
          </div>

          <div className="rounded-2xl bg-stone-50 border border-stone-200 p-5">
            <p className="text-base font-bold text-stone-700">
              {t.currentMedicines}
            </p>
            {medicines.length > 0 ? (
              <ul className="mt-2 space-y-2 text-xl font-bold text-[#1C1917]">
                {medicines.map((med, idx) => (
                  <li key={`${med.name}-${idx}`}>
                    • {med.name}{' '}
                    <span className="font-normal text-stone-700">
                      ({med.dose}, {med.frequency})
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xl text-stone-600">{t.noneRecorded}</p>
            )}
          </div>
        </div>
      </section>
    </Tilt>
  );
});
