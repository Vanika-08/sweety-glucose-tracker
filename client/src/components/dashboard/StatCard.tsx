import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string | null;
  unit?: string;
  icon: LucideIcon;
  description?: string;
  variant?: "teal" | "blue" | "amber" | "purple";
}

const variants = {
  teal: "bg-teal-50 text-teal-600",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
  purple: "bg-purple-50 text-purple-600",
};

export default function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  description,
  variant = "teal",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200
      bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>

        <div className={`rounded-lg p-2.5 ${variants[variant]}`}>
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-bold text-slate-900">
          {value ?? "—"}
        </span>

        {unit && value !== null && (
          <span className="text-xs font-medium text-slate-500">
            {unit}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-2 text-xs text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}