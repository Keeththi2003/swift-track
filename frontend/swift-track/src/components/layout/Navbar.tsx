import { useAuth } from "@/features/auth/useAuth";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="h-14 bg-slate-900/60 backdrop-blur-sm flex items-center justify-between px-6 border-b border-slate-800/60">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <User className="w-4 h-4" />
        <span>
          Welcome,{" "}
          <span className="text-slate-100 font-medium">
            {user?.fullName ?? "User"}
          </span>
        </span>
        {user?.role && (
          <span className="ml-2 px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
            {user.role}
          </span>
        )}
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleLogout}
        className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 gap-2"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </Button>
    </header>
  );
}