import { useDriverAuth } from "@/features/auth/useDriverAuth";
import { LogOut } from "lucide-react";

export default function Navbar() {
  const { driver, logout } = useDriverAuth();

  return (
    <header className="h-20 bg-slate-900 border-b border-slate-800 px-8 flex items-center justify-between">

      {/* Driver Info */}
      <div>
        <h1 className="text-xl font-semibold">
          Welcome back, {driver?.fullName}
        </h1>
        <p className="text-sm text-slate-400">
          Ready for today’s deliveries 
        </p>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-6">

        {/* Status Badge */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          Online
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 transition shadow-md"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}