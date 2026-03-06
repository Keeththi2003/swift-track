import { Card, CardContent } from "@/components/ui/card";
import { useDeliveriesList } from "../useDeliveriesList";
import { Link } from "react-router-dom";
import { Package, Search, ArrowRight } from "lucide-react";
import { useState } from "react";

const FILTERS = [
  "ALL",
  "CREATED",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
];

const stageColors: Record<string, string> = {
  CREATED: "text-slate-400 border-slate-600",
  PICKED_UP: "text-blue-400 border-blue-500/30",
  IN_TRANSIT: "text-indigo-400 border-indigo-500/30",
  OUT_FOR_DELIVERY: "text-amber-400 border-amber-500/30",
  DELIVERED: "text-emerald-400 border-emerald-500/30",
  FAILED: "text-red-400 border-red-500/30",
};

export default function DeliveriesPage() {
  const { filtered, loading, activeFilter, filterByStatus } =
    useDeliveriesList();
  const [search, setSearch] = useState("");

  const displayed = search
    ? filtered.filter(
        (d) =>
          d.orderId?.toLowerCase().includes(search.toLowerCase()) ||
          d.deliveryAddress?.toLowerCase().includes(search.toLowerCase()) ||
          d.trackingNumber?.toLowerCase().includes(search.toLowerCase())
      )
    : filtered;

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
        <h1 className="text-2xl font-bold text-white">All Deliveries</h1>
        <p className="text-slate-400 text-sm mt-1">
          {filtered.length} shipment{filtered.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search by order ID or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-slate-900/50 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((status) => (
          <button
            key={status}
            onClick={() => filterByStatus(status)}
            className={`px-3 py-1 text-xs rounded-full border transition-all ${
              activeFilter === status
                ? "bg-indigo-600 border-indigo-500 text-white"
                : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:border-slate-500"
            }`}
          >
            {status.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* List */}
      {displayed.length === 0 ? (
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-12 text-center">
            <Package className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No deliveries found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {displayed.map((d: any) => (
            <Link
              key={d.id}
              to={`/deliveries/${d.id}`}
              className="flex items-center justify-between p-4 rounded-lg bg-slate-900/60 border border-slate-800/40 hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 text-xs font-bold shrink-0">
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

              <div className="flex items-center gap-3">
                <span
                  className={`px-2.5 py-0.5 text-[10px] font-medium rounded-full border ${
                    stageColors[d.currentStage] || "text-slate-400 border-slate-600"
                  }`}
                >
                  {(d.currentStage || "UNKNOWN").replace(/_/g, " ")}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}