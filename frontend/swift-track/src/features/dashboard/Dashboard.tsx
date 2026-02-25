import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/common/StatusBadge";
import { useDashboard } from "./useDashboard";

export default function Dashboard() {
  const { stats, recentOrders, loading } = useDashboard();

  if (loading) {
    return <div className="text-slate-400">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Orders" value={stats?.totalOrders || 0} />
        <StatCard title="In Transit" value={stats?.inTransit || 0} />
        <StatCard title="Delivered" value={stats?.delivered || 0} />
        <StatCard title="Failed" value={stats?.failed || 0} />
      </div>

      {/* Recent Orders */}
      <Card className="bg-slate-900">
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-4">
            Recent Orders
          </h2>

          <table className="w-full text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="text-left py-2">Order ID</th>
                <th className="text-left py-2">Status</th>
                <th className="text-left py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-slate-800 hover:bg-slate-800 transition"
                >
                  <td className="py-3">{order.id}</td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <Card className="bg-slate-900 shadow-md">
      <CardContent className="p-6">
        <p className="text-slate-400 text-sm">{title}</p>
        <p className="text-3xl font-bold mt-2">{value}</p>
      </CardContent>
    </Card>
  );
}