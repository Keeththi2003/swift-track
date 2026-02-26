import { useDriverAuth } from "@/features/auth/useDriverAuth";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { driver, logout } = useDriverAuth();

  return (
    <header className="h-16 bg-slate-900 flex items-center justify-between px-6 border-b border-slate-800">
      <div className="text-sm text-slate-400">
        Welcome, <span className="text-slate-100">{driver?.fullName}</span>
      </div>

      <Button
        variant="outline"
        onClick={logout}
        className="border-slate-700"
      >
        Logout
      </Button>
    </header>
  );
}