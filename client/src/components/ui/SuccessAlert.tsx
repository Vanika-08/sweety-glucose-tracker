import { CheckCircle, X } from "lucide-react";

interface SuccessAlertProps {
  message: string;
  onClose: () => void;
}

export default function SuccessAlert({
  message,
  onClose,
}: SuccessAlertProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3
        rounded-lg border border-green-200 bg-green-50
        p-4 text-green-700"
    >
      <div className="flex items-center gap-3">
        <CheckCircle size={20} className="shrink-0" />

        <p className="text-sm font-medium">
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss success message"
      >
        <X size={18} />
      </button>
    </div>
  );
}