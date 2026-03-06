import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/common/StatusBadge";
import { useOrders } from "../useOrders";
import { Link } from "react-router-dom";
import { Search, PlusCircle, Package } from "lucide-react";

const STATUS_FILTERS = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
  "FAILED",
];

export default function OrdersPage() {
  const { filtered, loading, activeFilter, filterByStatus, searchOrders } =
    useOrders();
  const [search, setSearch] = useState("");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Orders</h1>
          <p className="text-slate-400 text-sm mt-1">
            {filtered.length} order{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link to="/orders/create">
          <Button className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2">
            <PlusCircle className="w-4 h-4" />
            New Order
          </Button>
        </Link>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search orders..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              searchOrders(e.target.value);
            }}
            className="pl-9 bg-slate-900/60 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => filterByStatus(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 ${
                activeFilter === status
                  ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                  : "bg-slate-800/60 text-slate-400 border border-transparent hover:bg-slate-800 hover:text-slate-300"
              }`}
            >
              {status.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <Card className="bg-slate-900/60 border-slate-800/60">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400">No orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-800/60">
                    <th className="text-left py-3 px-4">Reference</th>
                    <th className="text-left py-3 px-4">Delivery</th>
                    <th className="text-left py-3 px-4">Contact</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-right py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {filtered.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-slate-300">
                        {order.referenceCode || order.id?.slice(0, 8)}
                      </td>
                      <td className="py-3 px-4 text-slate-300 truncate max-w-[180px]">
                        {order.deliveryAddress}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-xs">
                        {order.contactName}
                      </td>
                      <td className="py-3 px-4 text-slate-300 text-xs">
                        {order.currency || "USD"} {Number(order.totalAmount || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-xs">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          to={`/orders/${order.id}`}
                          className="text-indigo-400 hover:text-indigo-300 text-xs font-medium transition-colors"
                        >
                          Track →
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