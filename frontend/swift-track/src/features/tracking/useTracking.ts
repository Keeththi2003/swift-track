import { useEffect, useState } from "react";
import { fetchShipmentByOrder } from "./tracking.service";

export const useTracking = (orderId: string) => {
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchShipmentByOrder(orderId);
        setShipment(data);
      } catch (err: any) {
        const msg = err?.response?.status === 404
          ? "No shipment found for this order yet. It may still be processing."
          : "Failed to load tracking data.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) load();
  }, [orderId]);

  return { shipment, setShipment, loading, error };
};