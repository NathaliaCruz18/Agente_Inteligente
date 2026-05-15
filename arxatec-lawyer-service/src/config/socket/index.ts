import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer;

export const initSocket = (server: HttpServer) => {
  io = new SocketIOServer(server, {
    cors: {
      origin: [
        'http://localhost:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173',
        'https://localhost:3000',
        'https://127.0.0.1:3000',
        'https://abogado.arxatec.net',
      ],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join_task_channel', (taskId: string) => {
      const room = `task:${taskId}`;
      socket.join(room);

      socket.emit('joined_task_channel', { room, taskId });
    });

    socket.on('join_user_channel', (userId: string) => {
      socket.join(`user:${userId}`);
    });

    socket.on('join_file_processing', (workspaceId: string) => {
      socket.join(`workspace:${workspaceId}:file-processing`);
    });

    socket.on('leave_file_processing', (workspaceId: string) => {
      socket.leave(`workspace:${workspaceId}:file-processing`);
    });

    socket.on('disconnect', () => {
    });

    socket.on('error', () => {
    });
  });
};

export { io };
