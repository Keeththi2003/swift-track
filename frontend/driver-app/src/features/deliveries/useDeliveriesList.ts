import { useEffect, useState } from "react";
import { fetchMyDeliveries } from "./delivery.service";

export const useDeliveriesList = () => {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("ALL");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchMyDeliveries();
        const list = Array.isArray(data) ? data : [];
        setDeliveries(list);
        setFiltered(list);
      } catch (err) {
        console.error("Delivery list error", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filterByStatus = (status: string) => {
    setActiveFilter(status);
    if (status === "ALL") {
      setFiltered(deliveries);
    } else {
      setFiltered(
        deliveries.filter((d) => d.currentStage === status)
      );
    }
  };

  return { filtered, loading, activeFilter, filterByStatus };
};