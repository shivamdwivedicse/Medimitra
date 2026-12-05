import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Translations } from '../i18n/en';
import type { LabTest } from '../types/medical';

interface LabTestsTableProps {
  tests: LabTest[];
  t: Translations['report'];
}

/**
 * Displays lab results in an accessible table with explicit status labels.
 * @param props Lab results and localized report copy.
 * @returns The lab-results section.
 */
export function LabTestsTable({ tests, t }: LabTestsTableProps) {
  return (
    <section aria-labelledby="tests-heading" className="space-y-5">
      <h2 id="tests-heading" className="text-3xl font-extrabold text-[#1C1917]">
        {t.testsTitle}
      </h2>

      {tests.length === 0 ? (
        <p className="rounded-2xl border border-stone-200 bg-white p-6 text-lg text-stone-600">
          {t.noTests}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <caption className="sr-only">{t.testsTitle}</caption>
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50">
                <th
                  scope="col"
                  className="py-4 px-5 text-base font-bold text-[#1C1917]"
                >
                  {t.testCols.name}
                </th>
                <th
                  scope="col"
                  className="py-4 px-5 text-base font-bold text-[#1C1917]"
                >
                  {t.testCols.value}
                </th>
                <th
                  scope="col"
                  className="py-4 px-5 text-base font-bold text-[#1C1917]"
                >
                  {t.testCols.normalRange}
                </th>
                <th
                  scope="col"
                  className="py-4 px-5 text-base font-bold text-[#1C1917]"
                >
                  {t.testCols.status}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {tests.map((test, idx) => {
                const isAbnormal = test.status === 'abnormal';
                return (
                  <tr
                    key={`${test.name}-${idx}`}
                    className="hover:bg-stone-50/70 transition-colors"
                  >
                    <td className="py-4 px-5 text-lg font-bold text-[#1C1917]">
                      {test.name}
                    </td>
                    <td className="py-4 px-5 text-lg font-semibold text-[#1C1917] tabular-nums">
                      {test.value} {test.unit}
                    </td>
                    <td className="py-4 px-5 text-lg text-stone-700 tabular-nums">
                      {test.normalRange}
                    </td>
                    <td className="py-4 px-5 text-lg font-bold">
                      <span
                        className={`inline-flex items-center gap-2 ${
                          isAbnormal ? 'text-[#991B1B]' : 'text-[#0F766E]'
                        }`}
                      >
                        {isAbnormal ? (
                          <AlertCircle
                            aria-hidden="true"
                            className="h-5 w-5 text-[#DC2626]"
                          />
                        ) : (
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-5 w-5 text-[#0F766E]"
                          />
                        )}
                        <span>{t.testStatus[test.status]}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
