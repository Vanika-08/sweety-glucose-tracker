import { useAuth } from "../hooks/useAuth";
import Button from "../components/ui/Button";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center
      justify-center bg-slate-50 p-6">

      <div className="w-full max-w-md rounded-2xl
        border border-slate-200 bg-white p-8 shadow-sm">

        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.name}!
        </h1>

        <p className="mt-2 text-slate-500">
          {user?.email}
        </p>

        <p className="mt-4 text-sm text-brand-700">
          Authentication successful.
        </p>

        <Button
          onClick={logout}
          className="mt-6 w-full"
        >
          Logout
        </Button>
      </div>
    </main>
  );
}