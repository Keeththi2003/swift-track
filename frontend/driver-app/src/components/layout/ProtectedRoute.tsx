import { Navigate } from "react-router-dom";
import { type ReactElement } from "react";
import { useDriverAuth } from "@/features/auth/useDriverAuth";

export default function ProtectedRoute({
  children,
}: {
  children: ReactElement;
}) {
  const { token, driver } = useDriverAuth();

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (driver?.role !== "DRIVER") {
    return <Navigate to="/login" />;
  }

  return children;
}