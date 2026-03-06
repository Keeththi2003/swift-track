import { useEffect, useState } from "react";
import { fetchMyOrders } from "./order.service";

export const useOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("ALL");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchMyOrders();
        const list = Array.isArray(data) ? data : [];
        setOrders(list);
        setFiltered(list);
      } catch (err) {
        console.error("Orders fetch error", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filterByStatus = (status: string) => {
    setActiveFilter(status);
    if (status === "ALL") {
      setFiltered(orders);
    } else {
      setFiltered(orders.filter((o) => o.status === status));
    }
  };

  const searchOrders = (query: string) => {
    const base = activeFilter === "ALL" ? orders : orders.filter((o) => o.status === activeFilter);
    if (!query.trim()) {
      setFiltered(base);
      return;
    }
    setFiltered(
      base.filter(
        (o) =>
          o.id?.toLowerCase().includes(query.toLowerCase()) ||
          o.referenceCode?.toLowerCase().includes(query.toLowerCase()) ||
          o.deliveryAddress?.toLowerCase().includes(query.toLowerCase())
      )
    );
  };

  return { orders, filtered, loading, activeFilter, filterByStatus, searchOrders };
};