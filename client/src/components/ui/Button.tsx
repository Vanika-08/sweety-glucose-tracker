import type { ComponentProps } from "react";
import { LoaderCircle } from "lucide-react";

interface ButtonProps extends ComponentProps<"button"> {
  isLoading?: boolean;
}

export default function Button({
  children,
  isLoading = false,
  disabled,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`flex items-center justify-center gap-2
        rounded-lg bg-brand-600 px-5 py-3
        text-sm font-semibold text-white transition
        hover:bg-brand-700
        focus-visible:ring-2 focus-visible:ring-brand-500
        focus-visible:ring-offset-2
        disabled:opacity-60 ${className}`}
    >
      {isLoading && (
        <LoaderCircle size={18} className="animate-spin" />
      )}

      {children}
    </button>
  );
}