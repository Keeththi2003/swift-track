import { Card, CardContent } from "@/components/ui/card";
import { useDeliveriesList } from "../useDeliveriesList";
import { Link } from "react-router-dom";

export default function DeliveriesPage() {
  const { filtered, loading, filterByStatus } =
    useDeliveriesList();

  if (loading) {
    return <div className="text-slate-400">Loading deliveries...</div>;
  }

  return (
    <div className="space-y-8">

      <h1 className="text-3xl font-bold">
        All Deliveries
      </h1>

      {/* Filters */}
      <div className="flex gap-3">
        {["ALL", "IN_TRANSIT", "DELIVERED", "FAILED"].map(
          (status) => (
            <button
              key={status}
              onClick={() => filterByStatus(status)}
              className="px-4 py-2 text-sm rounded-lg bg-slate-800 hover:bg-indigo-600 transition"
            >
              {status}
            </button>
          )
        )}
      </div>

      {/* Delivery List */}
      <Card className="bg-slate-900 border border-slate-800">
        <CardContent className="p-6 space-y-4">

          {filtered.map((delivery) => (
            <div
              key={delivery.id}
              className="flex justify-between items-center p-4 rounded-xl bg-slate-800 hover:bg-slate-700 transition"
            >
              <div className="flex items-center gap-4">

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

        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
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