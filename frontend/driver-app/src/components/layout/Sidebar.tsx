import { NavLink } from "react-router-dom";
import { LayoutDashboard, Package } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 p-6 hidden md:flex flex-col">
      
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="p-3 bg-indigo-600 rounded-xl shadow-lg">
          <Package size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold">SwiftTrack</h2>
          <p className="text-xs text-slate-400">Driver Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-3">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
              isActive
                ? "bg-indigo-600 text-white"
                : "hover:bg-slate-800 text-slate-300"
            }`
          }
        >
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink
          to="/deliveries"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
              isActive
                ? "bg-indigo-600 text-white"
                : "hover:bg-slate-800 text-slate-300"
            }`
          }
        >
          <Package size={18} />
          Deliveries
        </NavLink>
      </nav>

      {/* Bottom Glow */}
      <div className="mt-auto">
        <div className="h-32 bg-indigo-600/20 blur-3xl rounded-full" />
      </div>
    </aside>
  );
}