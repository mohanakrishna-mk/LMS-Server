import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '@shared/config/env';

let io: Server;

export function setupSocketIO(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin,
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // ─── Auth middleware ───
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('Authentication required'));

    try {
      const decoded = jwt.verify(token as string, env.jwt.secret) as {
        userId: number;
        role: string;
      };
      (socket as any).userId = decoded.userId;
      (socket as any).userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  // ─── Connection handler ───
  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    console.log(`🔌 Socket connected: user ${userId}`);

    // Join user-specific room for targeted notifications
    socket.join(`user:${userId}`);

    // Join course rooms when student is watching a lesson
    socket.on('join:course', (courseId: number) => {
      socket.join(`course:${courseId}`);
    });

    socket.on('leave:course', (courseId: number) => {
      socket.leave(`course:${courseId}`);
    });

    // Video progress sync (for resume across devices)
    socket.on('video:progress', (data: { lessonId: number; position: number; watchedSeconds: number }) => {
      // Broadcast to other sessions of the same user
      socket.to(`user:${userId}`).emit('video:sync', data);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: user ${userId}`);
    });
  });

  return io;
}

// ─── Emit helpers (used by services) ───

export function emitToUser(userId: number, event: string, data: any) {
  if (io) io.to(`user:${userId}`).emit(event, data);
}

export function emitToCourse(courseId: number, event: string, data: any) {
  if (io) io.to(`course:${courseId}`).emit(event, data);
}

export function getIO() {
  return io;
}
