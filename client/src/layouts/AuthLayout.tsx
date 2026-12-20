import { Activity, ShieldCheck, ChartNoAxesCombined } from "lucide-react";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <aside
        className="relative hidden flex-col justify-between
          overflow-hidden bg-gradient-to-br
          from-brand-700 to-brand-900 p-12 text-white lg:flex"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/15 p-3">
            <Activity size={28} />
          </div>

          <span className="text-3xl font-bold tracking-tight">
            Sweety
          </span>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-4 text-sm font-medium uppercase
            tracking-widest text-teal-200">
            Your health companion
          </p>

          <h1 className="text-5xl font-bold leading-tight">
            Small steps.
            <br />
            Healthier days.
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-teal-100">
            Track your glucose levels, understand your
            patterns and stay informed about your health.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-center gap-3">
              <Activity size={22} />
              <span>Simple daily glucose tracking</span>
            </div>

            <div className="flex items-center gap-3">
              <ChartNoAxesCombined size={22} />
              <span>Daily and monthly health insights</span>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck size={22} />
              <span>Private, account-based tracking</span>
            </div>
          </div>
        </div>

        <p className="text-sm text-teal-200">
          Your personal blood glucose companion.
        </p>

        <div className="pointer-events-none absolute
          -bottom-40 -right-40 h-96 w-96 rounded-full
          border-[50px] border-white/5" />
      </aside>

      <section className="flex min-h-screen flex-col
        items-center justify-center bg-white px-6 py-12">

        <div className="mb-10 flex items-center gap-2
          text-brand-700 lg:hidden">
          <Activity size={30} />

          <span className="text-3xl font-bold">
            Sweety
          </span>
        </div>

        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </section>
    </main>
  );
}