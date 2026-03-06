import { Card, CardContent } from "@/components/ui/card";
import { useDriverDashboard } from "../useDeliveries";
import { Link } from "react-router-dom";
import {
  Package,
  CheckCircle2,
  Clock,
  Truck,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

const stageColors: Record<string, string> = {
  CREATED: "text-slate-400 border-slate-600",
  PICKED_UP: "text-blue-400 border-blue-500/30",
  IN_TRANSIT: "text-indigo-400 border-indigo-500/30",
  OUT_FOR_DELIVERY: "text-amber-400 border-amber-500/30",
  DELIVERED: "text-emerald-400 border-emerald-500/30",
  FAILED: "text-red-400 border-red-500/30",
};

export default function DriverDashboard() {
  const { deliveries, stats, loading } = useDriverDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Your delivery overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard
          title="Total"
          value={stats.total}
          icon={Package}
          color="indigo"
        />
        <StatCard
          title="Active"
          value={stats.inTransit}
          icon={Truck}
          color="amber"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="blue"
        />
        <StatCard
          title="Delivered"
          value={stats.delivered}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Failed"
          value={stats.failed}
          icon={AlertTriangle}
          color="red"
        />
      </div>

      {/* Active Deliveries */}
      <Card className="bg-slate-900/60 border-slate-800/60">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              My Deliveries
            </h2>
            <Link
              to="/deliveries"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {deliveries.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No deliveries assigned yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {deliveries.slice(0, 8).map((d: any) => (
                <Link
                  key={d.id}
                  to={`/deliveries/${d.id}`}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-800/40 hover:border-slate-700 transition-all group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 text-xs font-bold shrink-0">
                      {d.routeOrder || "#"}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-white font-medium truncate">
                        Order #{String(d.orderId).slice(0, 8)}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {d.deliveryAddress || "Address pending"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-medium rounded-full border ${
                      stageColors[d.currentStage] || "text-slate-400 border-slate-600"
                    }`}
                  >
                    {(d.currentStage || "UNKNOWN").replace(/_/g, " ")}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: any;
  color: string;
}) {
  const colors: Record<string, { bg: string; text: string; icon: string }> = {
    indigo: { bg: "bg-indigo-500/10", text: "text-indigo-400", icon: "text-indigo-500" },
    emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", icon: "text-emerald-500" },
    amber: { bg: "bg-amber-500/10", text: "text-amber-400", icon: "text-amber-500" },
    red: { bg: "bg-red-500/10", text: "text-red-400", icon: "text-red-500" },
    blue: { bg: "bg-blue-500/10", text: "text-blue-400", icon: "text-blue-500" },
  };
  const c = colors[color] || colors.indigo;

  return (
    <Card className="bg-slate-900/60 border-slate-800/60">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className={`p-1.5 rounded-md ${c.bg}`}>
            <Icon className={`w-3.5 h-3.5 ${c.icon}`} />
          </div>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{title}</span>
        </div>
        <p className={`text-2xl font-bold ${c.text}`}>{value}</p>
      </CardContent>
    </Card>
  );
}