import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useTracking } from "../useTracking";
import { useSocket } from "@/hooks/useSocket";

const stages = [
  "CREATED",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export default function TrackOrderPage() {
  const { id } = useParams();
  const { shipment, setShipment, loading } = useTracking(id!);

  // Real-time updates
  useSocket("tracking_update", (data) => {
    if (data.orderId === id) {
      setShipment(data);
    }
  });

  if (loading) {
    return <div className="text-slate-400">Loading tracking...</div>;
  }

  if (!shipment) {
    return <div className="text-red-500">Shipment not found</div>;
  }

  const currentIndex = stages.indexOf(shipment.currentStage);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">
        Tracking Order #{shipment.orderId}
      </h1>

      {/* Current Status */}
      <Card className="bg-slate-900">
        <CardContent className="p-6">
          <p className="text-slate-400">Current Status</p>
          <p className="text-2xl font-bold mt-2 text-indigo-400">
            {shipment.currentStage}
          </p>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card className="bg-slate-900">
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-6">
            Shipment Timeline
          </h2>

          <div className="flex justify-between items-center">
            {stages.map((stage, index) => (
              <div
                key={stage}
                className="flex flex-col items-center flex-1"
              >
                <div
                  className={`w-6 h-6 rounded-full ${
                    index <= currentIndex
                      ? "bg-emerald-500"
                      : "bg-slate-700"
                  }`}
                />
                <p className="text-xs mt-2 text-center">
                  {stage}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Driver Info */}
      {shipment.driver && (
        <Card className="bg-slate-900">
          <CardContent className="p-6 space-y-2">
            <h2 className="text-lg font-semibold">
              Driver Information
            </h2>
            <p>Name: {shipment.driver.name}</p>
            <p>Vehicle: {shipment.driver.vehicleNumber}</p>
          </CardContent>
        </Card>
      )}

      {/* Delivery Proof */}
      {shipment.proofUrl && (
        <Card className="bg-slate-900">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">
              Proof of Delivery
            </h2>
            <img
              src={shipment.proofUrl}
              alt="Delivery Proof"
              className="rounded-xl"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}