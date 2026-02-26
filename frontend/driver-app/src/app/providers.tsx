import { type ReactNode } from "react";
import { DriverAuthProvider } from "@/features/auth/driverAuth.context";

export const Providers = ({ children }: { children: ReactNode }) => {
  return <DriverAuthProvider>{children}</DriverAuthProvider>;
};