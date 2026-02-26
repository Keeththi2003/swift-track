import { useEffect, useState } from "react";
import {
  fetchDeliveryDetails,
} from "./delivery.service";

export const useDeliveryDetails = (id: string) => {
  const [delivery, setDelivery] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await fetchDeliveryDetails(id);
      setDelivery(data);
    } catch (error) {
      console.error("Delivery fetch error", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  return { delivery, setDelivery, loading };
};