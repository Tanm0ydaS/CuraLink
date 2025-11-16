// lib/socket.ts
import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket() {
  if (!socket) {
    socket = io({
      path: "/api/socket",
      autoConnect: true,
      transports: ["websocket"],
    });
    socket.on("connect", () => console.log("Socket connected:", socket?.id));
    socket.on("disconnect", () => console.log("Socket disconnected"));
  }
  return socket;
}
