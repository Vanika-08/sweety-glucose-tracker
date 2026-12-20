import type { ComponentProps } from "react";

interface SelectProps extends ComponentProps<"select"> {
  label: string;
  error?: string;
}

export default function Select({
  label,
  error,
  id,
  name,
  children,
  className = "",
  ...props
}: SelectProps) {
  const selectId = id ?? name;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={selectId}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <select
        {...props}
        id={selectId}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${selectId}-error` : undefined
        }
        className={`w-full rounded-lg border bg-white
          px-4 py-3 text-sm outline-none transition
          focus:ring-2 focus:ring-brand-100
          ${
            error
              ? "border-red-500"
              : "border-slate-300 focus:border-brand-500"
          } ${className}`}
      >
        {children}
      </select>

      {error && (
        <p
          id={`${selectId}-error`}
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}