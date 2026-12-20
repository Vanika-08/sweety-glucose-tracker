import { useState } from "react";
import { Trash2, LoaderCircle } from "lucide-react";

import type { Reading } from "../../types/reading.types";

import { formatDate } from "../../utils/date";
import { SLOT_LABELS } from "../../utils/glucose";
import { getErrorMessage } from "../../utils/error";

import Modal from "../ui/Modal";
import ErrorAlert from "../ui/ErrorAlert";

interface DeleteReadingDialogProps {
  reading: Reading;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export default function DeleteReadingDialog({
  reading,
  onConfirm,
  onCancel,
}: DeleteReadingDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setError("");
    setIsDeleting(true);

    try {
      await onConfirm();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      title="Delete Reading"
      onClose={onCancel}
      isBusy={isDeleting}
    >
      <div className="space-y-5">

        <ErrorAlert message={error} />

        <div className="flex h-12 w-12 items-center
          justify-center rounded-full bg-red-50">

          <Trash2 size={24} className="text-red-600" />
        </div>

        <p className="text-sm leading-relaxed text-slate-600">
          Are you sure you want to delete this glucose
          reading? This action cannot be undone.
        </p>

        <div className="space-y-2 rounded-lg
          bg-slate-50 p-4 text-sm">

          <p>
            <strong>Date:</strong>{" "}
            {formatDate(reading.date)}
          </p>

          <p>
            <strong>Slot:</strong>{" "}
            {SLOT_LABELS[reading.slot]}
          </p>

          <p>
            <strong>Glucose:</strong>{" "}
            {reading.value} mg/dL
          </p>

        </div>

        <div className="flex justify-end gap-3">

          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg border border-slate-300
              px-5 py-3 text-sm font-medium text-slate-600
              hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex items-center gap-2 rounded-lg
              bg-red-600 px-5 py-3 text-sm font-semibold
              text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {isDeleting ? "Deleting..." : "Delete Reading"}
          </button>

        </div>
      </div>
    </Modal>
  );
}