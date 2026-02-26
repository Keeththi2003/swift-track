import { useEffect, useState } from "react";
import { fetchDeliveries } from "./delivery.service";

export const useDeliveriesList = () => {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDeliveries();
        setDeliveries(data);
        setFiltered(data);
      } catch (err) {
        console.error("Delivery list error", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filterByStatus = (status: string) => {
    if (status === "ALL") {
      setFiltered(deliveries);
    } else {
      setFiltered(
        deliveries.filter((d) => d.status === status)
      );
    }
  };

  return { filtered, loading, filterByStatus };
};