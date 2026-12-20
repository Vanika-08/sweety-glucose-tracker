import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

interface NavbarProps {
  onMenuClick: () => void;
  isSidebarOpen: boolean;
}

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/readings": "Glucose Readings",
  "/reports": "Reports",
};

export default function Navbar({
  onMenuClick,
  isSidebarOpen,
}: NavbarProps) {
  const { user } = useAuth();
  const location = useLocation();

  const initials = user?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-20
      items-center justify-between border-b
      border-slate-200 bg-white px-4 sm:px-6">

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          aria-controls="app-sidebar"
          aria-expanded={isSidebarOpen}
          className="rounded-lg p-2 text-slate-600
            hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <h2 className="text-lg font-semibold text-slate-900">
          {pageTitles[location.pathname] ?? "Sweety"}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">
            {user?.name}
          </p>

          <p className="text-xs text-slate-500">
            {user?.email}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center
          justify-center rounded-full bg-brand-100
          text-sm font-bold text-brand-700">
          {initials || "U"}
        </div>
      </div>
    </header>
  );
}