import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

interface UseSocketOptions {
  event: string;
  handler: (data: any) => void;
}

// Simplified: Removed unused p0 and p1
export const useSocket = ({ event, handler }: UseSocketOptions) => {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("driver_token");

    const socket = io(
      import.meta.env.VITE_SOCKET_URL || "http://localhost:3000",
      {
        auth: { token },
      }
    );

    socketRef.current = socket;

    // Listen to event
    socket.on(event, handler);

    return () => {
      socket.off(event, handler);
      socket.disconnect();
    };
  }, [event, handler]); // Dependencies ensure cleanup/resubscribe if event changes
};