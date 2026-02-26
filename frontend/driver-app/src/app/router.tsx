import { createBrowserRouter } from "react-router-dom";
import DriverLoginPage from "@/features/auth/pages/LoginPage";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import DriverLayout from "@/components/layout/DriverLayout";
import DriverDashboard from "@/features/deliveries/pages/Dashboard";
import DeliveryDetailsPage from "@/features/deliveries/pages/DeliveryDetailsPage";
import DeliveriesPage from "@/features/deliveries/pages/DeliveriesPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <DriverLoginPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <DriverLayout>
          <DriverDashboard />
        </DriverLayout>
      </ProtectedRoute>
    ),
  },

  {
    path: "/deliveries/:id",
    element: (
      <ProtectedRoute>
        <DriverLayout>
          <DeliveryDetailsPage />
        </DriverLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/deliveries",
    element: (
      <ProtectedRoute>
        <DriverLayout>
          <DeliveriesPage />
        </DriverLayout>
      </ProtectedRoute>
    ),
  }

]);