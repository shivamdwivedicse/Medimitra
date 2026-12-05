import { memo } from 'react';
import type { Translations } from '../i18n/en';
import type { Medicine } from '../types/medical';

export interface MedicineTableProps {
  medicines: Medicine[];
  t: Translations['report'];
}

/**
 * Accessible, high-legibility table listing current medicines, doses, schedules, and purposes.
 * @param props Medicines and localized table labels.
 * @returns The medicine table or its empty state.
 */
export const MedicineTable = memo(function MedicineTable({
  medicines,
  t,
}: MedicineTableProps) {
  if (medicines.length === 0) {
    return (
      <p className="rounded-2xl border border-stone-200 bg-white p-6 text-lg text-stone-600">
        {t.noMedicines}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
      <table className="w-full text-left border-collapse">
        <caption className="sr-only">{t.medicinesTitle}</caption>
        <thead>
          <tr className="border-b border-stone-200 bg-stone-50">
            <th
              scope="col"
              className="py-4 px-5 text-base font-bold text-[#1C1917]"
            >
              {t.medicineCols.name}
            </th>
            <th
              scope="col"
              className="py-4 px-5 text-base font-bold text-[#1C1917]"
            >
              {t.medicineCols.dose}
            </th>
            <th
              scope="col"
              className="py-4 px-5 text-base font-bold text-[#1C1917]"
            >
              {t.medicineCols.frequency}
            </th>
            <th
              scope="col"
              className="py-4 px-5 text-base font-bold text-[#1C1917]"
            >
              {t.medicineCols.purpose}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {medicines.map((med, index) => (
            <tr
              key={`${med.name}-${index}`}
              className="hover:bg-stone-50/70 transition-colors"
            >
              <td className="py-4 px-5 text-lg font-bold text-[#1C1917]">
                {med.name}
              </td>
              <td className="py-4 px-5 text-lg text-[#1C1917] tabular-nums">
                {med.dose}
              </td>
              <td className="py-4 px-5 text-lg text-[#1C1917]">
                {med.frequency}
              </td>
              <td className="py-4 px-5 text-lg text-stone-700">
                {med.purpose}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
