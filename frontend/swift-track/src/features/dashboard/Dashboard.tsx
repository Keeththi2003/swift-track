import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/common/StatusBadge";
import { useDashboard } from "./useDashboard";
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

const statCards = [
  { key: "totalOrders", label: "Total Orders", icon: Package, color: "from-indigo-500 to-blue-600", shadowColor: "shadow-indigo-500/10" },
  { key: "pending", label: "Pending", icon: Clock, color: "from-yellow-500 to-orange-500", shadowColor: "shadow-yellow-500/10" },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2, color: "from-sky-500 to-cyan-600", shadowColor: "shadow-sky-500/10" },
  { key: "processing", label: "Processing", icon: AlertTriangle, color: "from-cyan-500 to-teal-600", shadowColor: "shadow-cyan-500/10" },
  { key: "dispatched", label: "Dispatched", icon: Truck, color: "from-blue-500 to-indigo-600", shadowColor: "shadow-blue-500/10" },
  { key: "inTransit", label: "In Transit", icon: Truck, color: "from-violet-500 to-purple-600", shadowColor: "shadow-violet-500/10" },
  { key: "delivered", label: "Delivered", icon: CheckCircle2, color: "from-emerald-500 to-green-600", shadowColor: "shadow-emerald-500/10" },
  { key: "failed", label: "Failed", icon: XCircle, color: "from-red-500 to-rose-600", shadowColor: "shadow-red-500/10" },
] as const;

export default function Dashboard() {
  const { stats, recentOrders, loading } = useDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">
          Overview of your logistics activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-4">
        {statCards.map(({ key, label, icon: Icon, color, shadowColor }) => (
          <Card
            key={key}
            className={`bg-slate-900/60 border-slate-800/60 hover:border-slate-700/60 transition-all duration-200 ${shadowColor} shadow-lg`}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">
                {stats?.[key] ?? 0}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="bg-slate-900/60 border-slate-800/60">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-white">
              Recent Orders
            </h2>
            <Link
              to="/orders"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No orders yet</p>
              <Link
                to="/orders/create"
                className="text-indigo-400 text-sm hover:text-indigo-300 mt-2 inline-block"
              >
                Create your first order
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-500 text-xs uppercase tracking-wider">
                    <th className="text-left py-2.5 pr-4">Reference</th>
                    <th className="text-left py-2.5 pr-4">Delivery Address</th>
                    <th className="text-left py-2.5 pr-4">Status</th>
                    <th className="text-left py-2.5 pr-4">Created</th>
                    <th className="text-right py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 pr-4 font-mono text-xs text-slate-300">
                        {order.referenceCode || order.id?.slice(0, 8)}
                      </td>
                      <td className="py-3 pr-4 text-slate-300 truncate max-w-[200px]">
                        {order.deliveryAddress}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-3 pr-4 text-slate-400 text-xs">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          to={`/orders/${order.id}`}
                          className="text-indigo-400 hover:text-indigo-300 text-xs font-medium transition-colors"
                        >
                          Track
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}