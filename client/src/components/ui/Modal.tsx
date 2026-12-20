import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  isBusy?: boolean;
}

export default function Modal({
  title,
  description,
  children,
  onClose,
  isBusy = false,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!isBusy) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)]
        max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl
        bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
    >
      <div className="flex items-start justify-between
        border-b border-slate-200 p-6">

        <div>
          <h2
            id="modal-title"
            className="text-xl font-semibold text-slate-900"
          >
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-sm text-slate-500">
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={isBusy}
          aria-label="Close modal"
          className="rounded-lg p-1 text-slate-400
            hover:bg-slate-100 hover:text-slate-700
            disabled:opacity-50"
        >
          <X size={22} />
        </button>
      </div>

      <div className="p-6">{children}</div>
    </dialog>
  );
}