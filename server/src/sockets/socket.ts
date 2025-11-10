import { Server as IOServer } from 'socket.io';
import http from 'http';

let io: IOServer | null = null;
export function initSocket(server: http.Server) {
  io = new IOServer(server, { cors: { origin: '*' } });
  io.on('connection', socket => {
    socket.on('joinJob', (jobId: string) => socket.join(`job:${jobId}`));
  });
  return io;
}
export function getIo() {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
}