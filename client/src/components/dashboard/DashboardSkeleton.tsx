export default function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="animate-pulse space-y-6"
    >
      <div className="grid grid-cols-1 gap-4
        sm:grid-cols-2 xl:grid-cols-4">

        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200
              bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 rounded bg-slate-200" />

              <div className="h-10 w-10 rounded-lg bg-slate-100" />
            </div>

            <div className="mt-5 h-8 w-20 rounded bg-slate-200" />

            <div className="mt-3 h-3 w-24 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-96 rounded-xl border
          border-slate-200 bg-white p-6 xl:col-span-2">

          <div className="h-5 w-48 rounded bg-slate-200" />

          <div className="mt-8 h-64 rounded-lg bg-slate-100" />
        </div>

        <div className="h-96 rounded-xl border
          border-slate-200 bg-white p-6">

          <div className="h-5 w-36 rounded bg-slate-200" />

          <div className="mt-8 space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-12 rounded-lg bg-slate-100"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}