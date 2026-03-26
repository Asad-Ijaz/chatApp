import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:8000";

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"],
});

export const connectSocket = () => {
  if (!socket.connected) {
    socket.connect();
    console.log("🔌 Attempting to connect to socket...");
  }
};

socket.on("connect", () => {
  console.log("✅ Socket connected:", socket.id);
});

socket.on("connect_error", (error) => {
  console.error("❌ Socket connection error:", error);
});

socket.on("disconnect", (reason) => {
  console.log("🔌 Socket disconnected:", reason);
});

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};
