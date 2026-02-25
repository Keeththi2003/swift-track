import { useAuth } from "@/features/auth/useAuth";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-slate-900 flex items-center justify-between px-6 border-b border-slate-800">
      <div className="text-sm text-slate-400">
        Welcome, <span className="text-slate-100">{user?.fullName}</span>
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