import { createBrowserRouter } from "react-router-dom";
import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import AppLayout from "@/components/layout/AooLayout";
import Dashboard from "@/features/dashboard/Dashboard";
import OrdersPage from "@/features/orders/pages/OrdersPage";
import CreateOrderPage from "@/features/orders/pages/CreateOrderPage";
import TrackOrderPage from "@/features/tracking/pages/TrackingOrderPage"; import NotificationsPage from "@/features/notifications/pages/NotificationPage";
``

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <Dashboard />
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/orders",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <OrdersPage />
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/orders/create",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <CreateOrderPage />
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/orders/:id",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <TrackOrderPage />
        </AppLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/notifications",
    element: (
      <ProtectedRoute>
        <AppLayout>
          <NotificationsPage />
        </AppLayout>
      </ProtectedRoute>
    ),
  }
]);