import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 p-6 hidden md:block">
      <h2 className="text-xl font-bold text-indigo-500 mb-8">
        SwiftTrack
      </h2>

      <nav className="space-y-4">
        <Link
          to="/"
          className="block hover:text-indigo-400 transition"
        >
          Dashboard
        </Link>

        <Link
          to="/orders"
          className="block hover:text-indigo-400 transition"
        >
          Orders
        </Link>

        <Link
          to="/orders/create"
          className="block hover:text-indigo-400 transition"
        >
          Create Order
        </Link>

        <Link
          to="/notifications"
          className="block hover:text-indigo-400 transition"
        >
          Notifications
        </Link>
      </nav>
    </aside>
  );
}