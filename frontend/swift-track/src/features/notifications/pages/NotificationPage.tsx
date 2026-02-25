import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNotifications } from "../useNotifications";
import { Bell, CheckCircle, XCircle, Truck } from "lucide-react";

const getIcon = (type: string) => {
  switch (type) {
    case "ORDER_CREATED":
      return <Bell className="text-indigo-500" />;
    case "ORDER_CONFIRMED":
      return <CheckCircle className="text-emerald-500" />;
    case "ORDER_FAILED":
      return <XCircle className="text-red-500" />;
    case "SHIPMENT_UPDATE":
      return <Truck className="text-amber-500" />;
    default:
      return <Bell />;
  }
};

export default function NotificationsPage() {
  const { filtered, loading, filterByType, handleMarkAsRead } =
    useNotifications();

  if (loading) {
    return <div className="text-slate-400">Loading notifications...</div>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Notifications</h1>

      {/* Filter Buttons */}
      <div className="flex gap-3">
        {["ALL", "ORDER_CREATED", "SHIPMENT_UPDATE"].map(
          (type) => (
            <button
              key={type}
              onClick={() => filterByType(type)}
              className="px-3 py-1 text-xs bg-slate-800 rounded-full hover:bg-indigo-600 transition"
            >
              {type}
            </button>
          )
        )}
      </div>

      {/* Notification List */}
      <div className="space-y-4">
        {filtered.map((notification) => (
          <Card
            key={notification.id}
            className="bg-slate-900 hover:bg-slate-800 transition"
          >
            <CardContent className="p-6 flex justify-between items-center">
              <div className="flex items-center gap-4">
                {getIcon(notification.type)}
                <div>
                  <p className="font-semibold">
                    {notification.message}
                  </p>
                  <p className="text-sm text-slate-400">
                    {new Date(
                      notification.createdAt
                    ).toLocaleString()}
                  </p>
                </div>
              </div>

              {notification.status !== "SENT" && (
                <Button
                  size="sm"
                  onClick={() =>
                    handleMarkAsRead(notification.id)
                  }
                >
                  Mark as Read
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}