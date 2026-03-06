import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNotifications } from "../useNotifications";
import {
  Bell,
  CheckCircle,
  XCircle,
  Truck,
  Package,
  CheckCheck,
  Inbox,
} from "lucide-react";

const FILTERS = [
  "ALL",
  "ORDER_CREATED",
  "ORDER_CONFIRMED",
  "ORDER_FAILED",
  "SHIPMENT_UPDATE",
];

const getIcon = (type: string) => {
  switch (type) {
    case "ORDER_CREATED":
      return <Package className="w-5 h-5 text-indigo-400" />;
    case "ORDER_CONFIRMED":
      return <CheckCircle className="w-5 h-5 text-emerald-400" />;
    case "ORDER_FAILED":
      return <XCircle className="w-5 h-5 text-red-400" />;
    case "SHIPMENT_UPDATE":
      return <Truck className="w-5 h-5 text-amber-400" />;
    default:
      return <Bell className="w-5 h-5 text-slate-400" />;
  }
};

export default function NotificationsPage() {
  const {
    filtered,
    loading,
    unreadCount,
    activeFilter,
    filterByType,
    handleMarkAsRead,
    handleMarkAllAsRead,
  } = useNotifications();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-slate-400 text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={handleMarkAllAsRead}
            className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((type) => (
          <button
            key={type}
            onClick={() => filterByType(type)}
            className={`px-3 py-1 text-xs rounded-full border transition-all ${
              activeFilter === type
                ? "bg-indigo-600 border-indigo-500 text-white"
                : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:border-slate-500"
            }`}
          >
            {type.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-12 text-center">
            <Inbox className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No notifications</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((n: any) => {
            const isUnread = n.status !== "READ";
            return (
              <Card
                key={n.id}
                className={`transition-all border ${
                  isUnread
                    ? "bg-slate-900/80 border-indigo-500/20"
                    : "bg-slate-900/40 border-slate-800/40"
                }`}
              >
                <CardContent className="p-4 flex items-start gap-4">
                  <div className={`mt-0.5 p-2 rounded-lg ${
                    isUnread ? "bg-indigo-500/10" : "bg-slate-800/50"
                  }`}>
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${isUnread ? "text-white font-medium" : "text-slate-300"}`}>
                      {n.message}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {isUnread && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleMarkAsRead(n.id)}
                      className="text-xs text-slate-400 hover:text-white shrink-0"
                    >
                      Mark read
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}