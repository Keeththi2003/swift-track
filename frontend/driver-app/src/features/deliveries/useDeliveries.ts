import { useEffect, useState } from "react";
import { fetchMyDeliveries, fetchDriverProfile } from "./delivery.service";

export const useDriverDashboard = () => {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [shipments, driverProfile] = await Promise.all([
          fetchMyDeliveries(),
          fetchDriverProfile().catch(() => null),
        ]);
        const list = Array.isArray(shipments) ? shipments : [];
        setDeliveries(list);
        setProfile(driverProfile);
      } catch (error) {
        console.error("Dashboard error", error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = {
    total: deliveries.length,
    delivered: deliveries.filter((d) => d.currentStage === "DELIVERED").length,
    inTransit: deliveries.filter((d) =>
      ["IN_TRANSIT", "OUT_FOR_DELIVERY", "PICKED_UP"].includes(d.currentStage)
    ).length,
    failed: deliveries.filter((d) => d.currentStage === "FAILED").length,
    pending: deliveries.filter((d) => d.currentStage === "CREATED").length,
  };

  return { deliveries, profile, stats, loading };
};