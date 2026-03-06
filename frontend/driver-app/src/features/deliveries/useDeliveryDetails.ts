import { useEffect, useState } from "react";
import { fetchShipmentById } from "./delivery.service";

export const useDeliveryDetails = (id: string) => {
  const [delivery, setDelivery] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const data = await fetchShipmentById(id);
      setDelivery(data);
    } catch (err: any) {
      const msg =
        err?.response?.status === 404
          ? "Shipment not found."
          : "Failed to load delivery details.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
  }, [id]);

  return { delivery, setDelivery, loading, error };
};