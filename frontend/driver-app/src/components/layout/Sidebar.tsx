import { NavLink } from "react-router-dom";
import { LayoutDashboard, Package, Truck } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/deliveries", label: "Deliveries", icon: Package },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900/80 border-r border-slate-800/60 p-5 hidden md:flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-indigo-500 rounded-xl shadow-lg">
          <Truck size={18} className="text-white" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">SwiftTrack</h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">Driver Portal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? "bg-indigo-600/20 text-indigo-400 font-medium"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              }`
            }
          >
            <link.icon size={16} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <p className="text-[10px] text-slate-600 text-center">SwiftTrack Driver v1.0</p>
      </div>
    </aside>
  );
}