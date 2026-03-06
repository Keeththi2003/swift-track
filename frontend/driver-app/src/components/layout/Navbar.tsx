import { useDriverAuth } from "@/features/auth/useDriverAuth";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { driver, logout } = useDriverAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="h-16 bg-slate-900/60 border-b border-slate-800/40 px-6 flex items-center justify-between">
      <div>
        <h1 className="text-base font-semibold text-white">
          Welcome, {driver?.fullName || "Driver"}
        </h1>
        <p className="text-xs text-slate-500">Ready for deliveries</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          Online
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 gap-1.5"
        >
          <LogOut size={14} />
          Logout
        </Button>
      </div>
    </header>
  );
}
