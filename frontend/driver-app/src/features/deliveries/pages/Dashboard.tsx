import { Card, CardContent } from "@/components/ui/card";
import { useDriverDashboard } from "../useDeliveries";
import { Link } from "react-router-dom";

export default function DriverDashboard() {
  const { data, loading } = useDriverDashboard();

  if (loading) {
    return <div className="text-slate-400">Loading dashboard...</div>;
  }

  if (!data) {
    return <div className="text-red-500">No data available</div>;
  }

  return (
    <div className="space-y-10">

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Assigned Today" value={data.totalAssigned} />
        <StatCard title="Completed" value={data.completed} color="emerald" />
        <StatCard title="Pending" value={data.pending} color="amber" />
        <StatCard title="Failed" value={data.failed} color="red" />
      </div>

      {/* Route List */}
      <Card className="bg-slate-900 border border-slate-800">
        <CardContent className="p-8">
          <h2 className="text-xl font-semibold mb-6">
            Today's Delivery Route
          </h2>

          <div className="space-y-4">
            {data.deliveries.map((delivery: any) => (
              <div
                key={delivery.id}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-800 hover:bg-slate-700 transition"
              >
                <div className="flex items-center gap-4">
                  
                  {/* Route Order Circle */}
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-600 text-white font-bold">
                    {delivery.routeOrder}
                  </div>

                  <div>
                    <p className="font-semibold">
                      Order #{delivery.orderId}
                    </p>
                    <p className="text-sm text-slate-400">
                      {delivery.deliveryAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <StatusBadge status={delivery.status} />
                  
                  <Link
                    to={`/deliveries/${delivery.id}`}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition text-sm"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  color = "indigo",
}: {
  title: string;
  value: number;
  color?: string;
}) {
  const colorClasses: Record<string, string> = {
    indigo: "text-indigo-400",
    emerald: "text-emerald-400",
    amber: "text-amber-400",
    red: "text-red-400",
  };

  return (
    <Card className="bg-slate-900 border border-slate-800">
      <CardContent className="p-6">
        <p className="text-slate-400 text-sm">{title}</p>
        <p
          className={`text-3xl font-bold mt-2 ${colorClasses[color]}`}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    CREATED: "bg-slate-600",
    IN_TRANSIT: "bg-indigo-600",
    OUT_FOR_DELIVERY: "bg-amber-600",
    DELIVERED: "bg-emerald-600",
    FAILED: "bg-red-600",
  };

  return (
    <span
      className={`px-3 py-1 text-xs rounded-full text-white ${styles[status]}`}
    >
      {status}
    </span>
  );
}