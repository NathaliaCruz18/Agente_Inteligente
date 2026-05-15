import { io, type Socket } from "socket.io-client";

export type LawyerSocketHandle = {
  socket: Socket;
  dispose: () => void;
};

/**
 * Cliente Socket.IO hacia el mismo origen que `arxatec-lawyer-service`.
 * Eventos de sala existentes: `join_user_channel`, `join_file_processing`, etc.
 * (`src/config/socket/index.ts`).
 */
export function connectLawyerServiceSocket(apiBaseUrl: string): LawyerSocketHandle {
  const socket = io(apiBaseUrl.replace(/\/+$/, ""), {
    transports: ["websocket", "polling"],
    autoConnect: true,
  });

  const dispose = (): void => {
    socket.removeAllListeners();
    socket.disconnect();
  };

  return { socket, dispose };
}

export function joinUserChannel(socket: Socket, userId: string): void {
  socket.emit("join_user_channel", userId);
}
