import { useEffect, useState } from "react";
import { fetchShipment } from "./tracking.service";

export const useTracking = (orderId: string) => {
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadShipment = async () => {
    try {
      const data = await fetchShipment(orderId);
      setShipment(data);
    } catch (error) {
      console.error("Tracking fetch error", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipment();
  }, [orderId]);

  return { shipment, setShipment, loading };
};