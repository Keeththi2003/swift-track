import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/common/StatusBadge";
import { useOrders } from "../useOrders";
import { Link } from "react-router-dom";

export default function OrdersPage() {
  const { filtered, loading, filterByStatus, searchOrders } =
    useOrders();

  const [search, setSearch] = useState("");

  if (loading) {
    return <div className="text-slate-400">Loading orders...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Orders</h1>

      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <Input
          placeholder="Search by Order ID..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            searchOrders(e.target.value);
          }}
          className="max-w-sm"
        />

        <div className="flex gap-3">
          {["ALL", "CREATED", "IN_TRANSIT", "DELIVERED", "FAILED"].map(
            (status) => (
              <button
                key={status}
                onClick={() => filterByStatus(status)}
                className="px-3 py-1 text-xs bg-slate-800 rounded-full hover:bg-indigo-600 transition"
              >
                {status}
              </button>
            )
          )}
        </div>
      </div>

      <Card className="bg-slate-900">
        <CardContent className="p-6">
          <table className="w-full text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="text-left py-2">Order ID</th>
                <th className="text-left py-2">Status</th>
                <th className="text-left py-2">Created</th>
                <th className="text-left py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-slate-800 hover:bg-slate-800 transition"
                >
                  <td className="py-3">{order.id}</td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <Link
                      to={`/orders/${order.id}`}
                      className="text-indigo-400 hover:underline"
                    >
                      Track
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}