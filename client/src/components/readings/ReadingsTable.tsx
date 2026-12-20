import { Pencil, Trash2 } from "lucide-react";

import type { Reading } from "../../types/reading.types";

import { formatDate } from "../../utils/date";
import { SLOT_LABELS } from "../../utils/glucose";

interface ReadingsTableProps {
  readings: Reading[];
  onEdit: (reading: Reading) => void;
  onDelete: (reading: Reading) => void;
}

export default function ReadingsTable({
  readings,
  onEdit,
  onDelete,
}: ReadingsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-150 text-left text-sm">

        <thead className="border-b border-slate-200
          bg-slate-50 text-slate-500">

          <tr>
            <th scope="col" className="px-6 py-4 font-semibold">
              Date
            </th>

            <th scope="col" className="px-6 py-4 font-semibold">
              Meal Slot
            </th>

            <th scope="col" className="px-6 py-4 font-semibold">
              Glucose Value
            </th>

            <th scope="col" className="px-6 py-4 text-right font-semibold">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">

          {readings.map((reading) => (
            <tr
              key={reading.id}
              className="transition hover:bg-slate-50"
            >
              <td className="whitespace-nowrap px-6 py-4
                font-medium text-slate-700">
                {formatDate(reading.date)}
              </td>

              <td className="px-6 py-4">
                <span className="inline-flex rounded-full
                  bg-brand-50 px-3 py-1.5 text-xs
                  font-medium text-brand-700">

                  {SLOT_LABELS[reading.slot]}
                </span>
              </td>

              <td className="whitespace-nowrap px-6 py-4">
                <span className="font-semibold text-slate-900">
                  {reading.value}
                </span>

                <span className="ml-1 text-xs text-slate-500">
                  mg/dL
                </span>
              </td>

              <td className="px-6 py-4">
                <div className="flex justify-end gap-2">

                  <button
                    type="button"
                    onClick={() => onEdit(reading)}
                    aria-label={`Edit ${SLOT_LABELS[reading.slot]} reading`}
                    title="Edit reading"
                    className="rounded-lg p-2 text-brand-600
                      hover:bg-brand-50"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(reading)}
                    aria-label={`Delete ${SLOT_LABELS[reading.slot]} reading`}
                    title="Delete reading"
                    className="rounded-lg p-2 text-red-500
                      hover:bg-red-50"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>
              </td>
            </tr>
          ))}

        </tbody>
      </table>
    </div>
  );
}