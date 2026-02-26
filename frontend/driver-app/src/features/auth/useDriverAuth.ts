import { useContext } from "react";
import { DriverAuthContext } from "./driverAuth.context";

export const useDriverAuth = () => {
  const context = useContext(DriverAuthContext);
  if (!context) {
    throw new Error(
      "useDriverAuth must be used inside DriverAuthProvider"
    );
  }
  return context;
};