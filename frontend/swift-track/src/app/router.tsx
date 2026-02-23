import { createBrowserRouter } from "react-router-dom";
import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
// import Dashboard from "@/features/dashboard/Dashboard";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
{
  path: "/",
  element: (
    <ProtectedRoute>
        <div>Dashboard</div>
    </ProtectedRoute>
  ),
}]);