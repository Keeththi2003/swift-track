import { useParams, Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useTracking } from "../useTracking";
import { useSocket } from "@/hooks/useSocket";
import StatusBadge from "@/components/common/StatusBadge";
import {
  ArrowLeft,
  MapPin,
  Truck,
  CheckCircle2,
  Package,
  User,
  Phone,
  AlertTriangle,
} from "lucide-react";

const stages = [
  { key: "CREATED", label: "Created", icon: Package },
  { key: "PICKED_UP", label: "Picked Up", icon: Package },
  { key: "IN_TRANSIT", label: "In Transit", icon: Truck },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: MapPin },
  { key: "DELIVERED", label: "Delivered", icon: CheckCircle2 },
];

export default function TrackOrderPage() {
  const { id } = useParams();
  const { shipment, setShipment, loading, error } = useTracking(id!);

  useSocket("tracking_update", (data: any) => {
    if (data.orderId === id) {
      setShipment(data);
    }
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="space-y-6">
        <Link to="/orders" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-8 text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
            <p className="text-slate-300 text-sm">
              {error || "Shipment not found for this order."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentIndex = stages.findIndex((s) => s.key === shipment.currentStage);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/orders" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Orders
          </Link>
          <h1 className="text-2xl font-bold text-white">
            Order #{String(shipment.orderId).slice(0, 8)}
          </h1>
        </div>
        <StatusBadge status={shipment.currentStage} />
      </div>

      {/* Timeline */}
      <Card className="bg-slate-900/60 border-slate-800/60">
        <CardContent className="p-6">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-6">
            Shipment Timeline
          </h2>

          <div className="relative flex justify-between items-start">
            {/* Progress bar */}
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-700">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: currentIndex >= 0 ? `${(currentIndex / (stages.length - 1)) * 100}%` : "0%" }}
              />
            </div>

            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const done = index <= currentIndex;
              const active = index === currentIndex;
              return (
                <div key={stage.key} className="flex flex-col items-center flex-1 relative z-10">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      active
                        ? "bg-emerald-500 ring-4 ring-emerald-500/20"
                        : done
                          ? "bg-emerald-500"
                          : "bg-slate-700"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${done ? "text-white" : "text-slate-400"}`} />
                  </div>
                  <p className={`text-[10px] mt-2 text-center leading-tight ${
                    active ? "text-emerald-400 font-semibold" : done ? "text-slate-300" : "text-slate-500"
                  }`}>
                    {stage.label}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Shipment Info */}
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Shipment Info
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Shipment ID</span>
                <span className="text-white font-mono text-xs">{String(shipment.id).slice(0, 8)}</span>
              </div>
              {shipment.trackingNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Tracking #</span>
                  <span className="text-white font-mono text-xs">{shipment.trackingNumber}</span>
                </div>
              )}
              {shipment.estimatedDelivery && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Est. Delivery</span>
                  <span className="text-white text-xs">{new Date(shipment.estimatedDelivery).toLocaleDateString()}</span>
                </div>
              )}
              {shipment.createdAt && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Created</span>
                  <span className="text-white text-xs">{new Date(shipment.createdAt).toLocaleString()}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Driver Info */}
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Driver
            </h2>
            {shipment.driver ? (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-500" />
                  <span className="text-white">{shipment.driver.name}</span>
                </div>
                {shipment.driver.vehicleNumber && (
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-slate-500" />
                    <span className="text-white">{shipment.driver.vehicleNumber}</span>
                  </div>
                )}
                {shipment.driver.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span className="text-white">{shipment.driver.phone}</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No driver assigned yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delivery Proof */}
      {shipment.proofUrl && (
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Proof of Delivery
            </h2>
            <img
              src={shipment.proofUrl}
              alt="Delivery Proof"
              className="rounded-lg max-w-sm border border-slate-800"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}