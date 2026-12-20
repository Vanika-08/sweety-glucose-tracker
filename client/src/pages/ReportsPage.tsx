import PageHeader from "../components/ui/PageHeader";

export default function ReportsPage() {
  return (
    <div>
      <PageHeader
        title="Glucose Reports"
        description="Understand your daily and monthly glucose trends."
      />

      <div className="rounded-xl border border-slate-200
        bg-white p-8 text-center text-sm text-slate-500">
        Glucose reports module coming next.
      </div>
    </div>
  );
}