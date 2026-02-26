import { createBrowserRouter } from "react-router-dom";
import DriverLoginPage from "@/features/auth/pages/LoginPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <DriverLoginPage />,
  },
  
]);