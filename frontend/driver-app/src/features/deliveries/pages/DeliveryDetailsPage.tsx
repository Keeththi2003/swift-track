import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useDeliveryDetails } from "../useDeliveryDetails";
import {
  markDelivered,
  markFailed,
} from "../delivery.service";
import { useState } from "react";
import { useSocket } from "@/hooks/useSocket";

export default function DeliveryDetailsPage() {
  const { id } = useParams();
  const { delivery, setDelivery, loading } =
    useDeliveryDetails(id!);

  const [proofUrl, setProofUrl] = useState("");
  const [failReason, setFailReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Real-time update listener
  useSocket({
    event: "delivery_update",
    handler: (data) => {
      if (data.id === id) {
        setDelivery(data);
      }
    }
  });

  if (loading) {
    return <div className="text-slate-400">Loading delivery...</div>;
  }

  if (!delivery) {
    return <div className="text-red-500">Delivery not found</div>;
  }

  const handleComplete = async () => {
    setSubmitting(true);
    await markDelivered(id!, proofUrl);
    setSubmitting(false);
  };

  const handleFail = async () => {
    setSubmitting(true);
    await markFailed(id!, failReason);
    setSubmitting(false);
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">
          Order #{delivery.orderId}
        </h1>
        <p className="text-slate-400">
          Status: {delivery.status}
        </p>
      </div>

      {/* Customer Info */}
      <Card className="bg-slate-900 border border-slate-800">
        <CardContent className="p-6 space-y-2">
          <h2 className="text-lg font-semibold">
            Delivery Information
          </h2>
          <p><strong>Address:</strong> {delivery.deliveryAddress}</p>
          <p><strong>Contact:</strong> {delivery.contactName}</p>
          <p><strong>Phone:</strong> {delivery.contactPhone}</p>
        </CardContent>
      </Card>

      {/* Action Section */}
      {delivery.status !== "DELIVERED" &&
        delivery.status !== "FAILED" && (
          <Card className="bg-slate-900 border border-slate-800">
            <CardContent className="p-6 space-y-6">

              {/* Proof Input */}
              <div>
                <label className="text-sm text-slate-400">
                  Proof Image URL
                </label>
                <input
                  type="text"
                  placeholder="Paste proof image URL..."
                  className="w-full mt-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
                  value={proofUrl}
                  onChange={(e) =>
                    setProofUrl(e.target.value)
                  }
                />
              </div>

              {/* Fail Reason */}
              <div>
                <label className="text-sm text-slate-400">
                  Failure Reason
                </label>
                <input
                  type="text"
                  placeholder="Reason if failed..."
                  className="w-full mt-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100"
                  value={failReason}
                  onChange={(e) =>
                    setFailReason(e.target.value)
                  }
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleComplete}
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 transition font-semibold"
                >
                  Mark Delivered
                </button>

                <button
                  onClick={handleFail}
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 transition font-semibold"
                >
                  Mark Failed
                </button>
              </div>
            </CardContent>
          </Card>
        )}

      {/* Proof Preview */}
      {delivery.proofUrl && (
        <Card className="bg-slate-900 border border-slate-800">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">
              Proof of Delivery
            </h2>
            <img
              src={delivery.proofUrl}
              alt="Proof"
              className="rounded-xl max-h-64"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}