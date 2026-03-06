import { useParams, Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDeliveryDetails } from "../useDeliveryDetails";
import {
  completeDelivery,
  failDelivery,
  updateShipmentStage,
} from "../delivery.service";
import { useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import {
  ArrowLeft,
  MapPin,
  User,
  Phone,
  Truck,
  Package,
  CheckCircle2,
  AlertTriangle,
  Camera,
  ChevronRight,
  Route,
  Warehouse,
  ShieldCheck,
} from "lucide-react";

const stages = [
  { key: "CREATED", label: "Created", icon: Package },
  { key: "PICKED_UP", label: "Picked Up", icon: Package },
  { key: "IN_TRANSIT", label: "In Transit", icon: Truck },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: MapPin },
  { key: "DELIVERED", label: "Delivered", icon: CheckCircle2 },
];

const stageOrder = stages.map((s) => s.key);

export default function DeliveryDetailsPage() {
  const { id } = useParams();
  const { delivery, setDelivery, loading, error } = useDeliveryDetails(id!);

  const [proofUrl, setProofUrl] = useState("");
  const [failReason, setFailReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  useSocket({
    event: "tracking_update",
    handler: (data: any) => {
      if (data.id === id || data.orderId === delivery?.orderId) {
        setDelivery(data);
      }
    },
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !delivery) {
    return (
      <div className="space-y-6">
        <Link
          to="/deliveries"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-8 text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
            <p className="text-slate-300 text-sm">
              {error || "Shipment not found."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentIndex = stageOrder.indexOf(delivery.currentStage);
  const isFinal =
    delivery.currentStage === "DELIVERED" ||
    delivery.currentStage === "FAILED";

  const nextStage = !isFinal && currentIndex < stageOrder.length - 2
    ? stageOrder[currentIndex + 1]
    : null;

  const handleAdvanceStage = async () => {
    if (!nextStage) return;
    setSubmitting(true);
    setActionError("");
    try {
      const updated = await updateShipmentStage(id!, nextStage);
      setDelivery(updated);
    } catch {
      setActionError("Failed to update stage.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async () => {
    setSubmitting(true);
    setActionError("");
    try {
      const updated = await completeDelivery(id!, proofUrl);
      setDelivery(updated);
    } catch {
      setActionError("Failed to mark as delivered.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFail = async () => {
    if (!failReason.trim()) {
      setActionError("Please provide a failure reason.");
      return;
    }
    setSubmitting(true);
    setActionError("");
    try {
      const updated = await failDelivery(id!, failReason);
      setDelivery(updated);
    } catch {
      setActionError("Failed to mark as failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/deliveries"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-2xl font-bold text-white">
            Order #{String(delivery.orderId).slice(0, 8)}
          </h1>
        </div>
        <span
          className={`px-3 py-1 text-xs font-medium rounded-full border ${
            delivery.currentStage === "DELIVERED"
              ? "text-emerald-400 border-emerald-500/30"
              : delivery.currentStage === "FAILED"
                ? "text-red-400 border-red-500/30"
                : "text-indigo-400 border-indigo-500/30"
          }`}
        >
          {delivery.currentStage?.replace(/_/g, " ")}
        </span>
      </div>

      {/* Timeline */}
      <Card className="bg-slate-900/60 border-slate-800/60">
        <CardContent className="p-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-5">
            Progress
          </h2>
          <div className="relative flex justify-between items-start">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-700">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{
                  width:
                    currentIndex >= 0
                      ? `${(currentIndex / (stages.length - 1)) * 100}%`
                      : "0%",
                }}
              />
            </div>
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const done = index <= currentIndex;
              const active = index === currentIndex;
              return (
                <div
                  key={stage.key}
                  className="flex flex-col items-center flex-1 relative z-10"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      active
                        ? "bg-emerald-500 ring-4 ring-emerald-500/20"
                        : done
                          ? "bg-emerald-500"
                          : "bg-slate-700"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${done ? "text-white" : "text-slate-400"}`}
                    />
                  </div>
                  <p
                    className={`text-[10px] mt-2 text-center leading-tight ${
                      active
                        ? "text-emerald-400 font-semibold"
                        : done
                          ? "text-slate-300"
                          : "text-slate-500"
                    }`}
                  >
                    {stage.label}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Delivery Info */}
      <Card className="bg-slate-900/60 border-slate-800/60">
        <CardContent className="p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Delivery Info
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-500" />
              <span className="text-white">
                {delivery.deliveryAddress || "N/A"}
              </span>
            </div>
            {delivery.contactName && (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500" />
                <span className="text-white">{delivery.contactName}</span>
              </div>
            )}
            {delivery.contactPhone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-500" />
                <span className="text-white">{delivery.contactPhone}</span>
              </div>
            )}
            {delivery.trackingNumber && (
              <div className="flex justify-between">
                <span className="text-slate-400">Tracking #</span>
                <span className="text-white font-mono text-xs">
                  {delivery.trackingNumber}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {!isFinal && (
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Actions
            </h2>

            {/* Advance Stage */}
            {nextStage && (
              <Button
                onClick={handleAdvanceStage}
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white gap-2 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
                Advance to {nextStage.replace(/_/g, " ")}
              </Button>
            )}

            {/* Complete */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400 flex items-center gap-1">
                <Camera className="w-3 h-3" /> Proof of Delivery URL
              </label>
              <input
                type="text"
                placeholder="Paste proof image URL..."
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800/60 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50"
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
              />
              <Button
                onClick={handleComplete}
                disabled={submitting}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white gap-2 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark as Delivered
              </Button>
            </div>

            <div className="border-t border-slate-800/40 pt-4 space-y-2">
              <label className="text-xs text-slate-400">Failure Reason</label>
              <input
                type="text"
                placeholder="Reason if delivery failed..."
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800/60 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500/50"
                value={failReason}
                onChange={(e) => setFailReason(e.target.value)}
              />
              <Button
                onClick={handleFail}
                disabled={submitting}
                variant="ghost"
                className="w-full text-red-400 hover:bg-red-500/10 hover:text-red-300 gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                Mark as Failed
              </Button>
            </div>

            {actionError && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
                {actionError}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Delivery Proof */}
      {delivery.proofUrl && (
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Proof of Delivery
            </h2>
            <img
              src={delivery.proofUrl}
              alt="Proof"
              className="rounded-lg max-w-sm border border-slate-800"
            />
          </CardContent>
        </Card>
      )}

      {/* Saga Processing Results */}
      {delivery.metadata && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Processing Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {delivery.metadata.client && (
              <Card className="bg-slate-900/60 border-slate-800/60">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm font-semibold text-slate-300">Client Validation</h3>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {delivery.metadata.client.name && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Client</span>
                        <span className="text-white">{delivery.metadata.client.name}</span>
                      </div>
                    )}
                    {delivery.metadata.client.contractType && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Contract</span>
                        <span className="text-emerald-400 font-medium">{delivery.metadata.client.contractType}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {delivery.metadata.route && (
              <Card className="bg-slate-900/60 border-slate-800/60">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Route className="w-4 h-4 text-blue-400" />
                    <h3 className="text-sm font-semibold text-slate-300">Route Optimization</h3>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {delivery.metadata.route.distance && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Distance</span>
                        <span className="text-white">{delivery.metadata.route.distance}</span>
                      </div>
                    )}
                    {delivery.metadata.route.estimatedTime && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Est. Time</span>
                        <span className="text-white">{delivery.metadata.route.estimatedTime}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {delivery.metadata.warehouse && (
              <Card className="bg-slate-900/60 border-slate-800/60">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Warehouse className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-semibold text-slate-300">Warehouse</h3>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {delivery.metadata.warehouse.packageId && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Package ID</span>
                        <span className="text-white font-mono">{String(delivery.metadata.warehouse.packageId).slice(0, 8)}</span>
                      </div>
                    )}
                    {delivery.metadata.warehouse.status && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Status</span>
                        <span className="text-amber-400 font-medium">{delivery.metadata.warehouse.status}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}