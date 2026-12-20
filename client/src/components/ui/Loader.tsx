import { LoaderCircle } from "lucide-react";

interface LoaderProps {
  message?: string;
}

export default function Loader({
  message = "Loading...",
}: LoaderProps) {
  return (
    <div
      role="status"
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50"
    >
      <LoaderCircle
        className="h-9 w-9 animate-spin text-teal-600"
      />

      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
}