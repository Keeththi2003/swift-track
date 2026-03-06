import { useEffect } from "react";
import { io, Socket } from "socket.io-client";

export const useSocket = (
  event: string,
  callback: (data: any) => void
) => {
  useEffect(() => {
    const socket: Socket = io(
      import.meta.env.VITE_SOCKET_URL || "http://localhost:3000"
    );

    socket.on(event, callback);

    return () => {
      socket.disconnect();
    };
  }, [event, callback]);
};