import {
  Activity,
  LayoutDashboard,
  Droplets,
  ChartNoAxesCombined,
  LogOut,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigation = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Glucose Readings",
    path: "/readings",
    icon: Droplets,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
];

export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  const { logout } = useAuth();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-64
          flex-col border-r border-slate-200 bg-white
          transition-transform duration-300
          lg:translate-x-0
          ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
      >
        <div className="flex h-20 items-center
          justify-between border-b border-slate-100 px-6">

          <NavLink
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="rounded-xl bg-brand-600 p-2.5
              text-white">
              <Activity size={24} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-brand-700">
                Sweety
              </h1>

              <p className="text-xs text-slate-400">
                Glucose Tracker
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="text-slate-500 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 px-4 py-6"
        >
          <p className="mb-4 px-3 text-xs font-semibold
            uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <div className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg
                    px-3 py-3 text-sm font-medium transition
                    ${
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`
                  }
                >
                  <Icon size={20} />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3
              rounded-lg px-3 py-3 text-sm font-medium
              text-slate-600 transition
              hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={20} />
            Logout
          </button>

          <p className="mt-4 text-center text-xs text-slate-400">
            Sweety v1.0.0
          </p>
        </div>
      </aside>
    </>
  );
}