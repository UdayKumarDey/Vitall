import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyAccessToken, JWTPayload } from '../lib/jwt';
import { prisma } from '../lib/prisma';
import { createAuditLog } from '../services/audit';

interface AuthenticatedSocket extends Socket {
  user?: JWTPayload;
}

const userSockets = new Map<string, Set<string>>();

export function initializeSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true,
    },
  });

  io.use(async (socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return next(new Error('Authentication required'));
    }

    const payload = verifyAccessToken(token);
    if (!payload) {
      return next(new Error('Invalid token'));
    }

    socket.user = payload;
    next();
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.user!.userId;
    
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId)!.add(socket.id);

    socket.join(`user:${userId}`);

    socket.on('join_chat', async (chatId: string) => {
      const chat = await prisma.advisorChat.findUnique({
        where: { id: chatId },
        select: { userId: true, advisorId: true },
      });

      if (chat && (chat.userId === userId || chat.advisorId === userId)) {
        socket.join(`chat:${chatId}`);
      }
    });

    socket.on('send_message', async (data: { chatId: string; content: string }) => {
      const { chatId, content } = data;
      
      const chat = await prisma.advisorChat.findUnique({
        where: { id: chatId },
        select: { userId: true, advisorId: true, status: true },
      });

      if (!chat || chat.status === 'closed') {
        socket.emit('error', { message: 'Chat not found or closed' });
        return;
      }

      if (chat.userId !== userId && chat.advisorId !== userId) {
        socket.emit('error', { message: 'Not authorized' });
        return;
      }

      const message = await prisma.chatMessage.create({
        data: {
          chatId,
          senderId: userId,
          senderRole: socket.user!.role,
          content,
        },
      });

      await prisma.advisorChat.update({
        where: { id: chatId },
        data: { 
          status: 'active',
          updatedAt: new Date(),
        },
      });

      io.to(`chat:${chatId}`).emit('new_message', message);

      const recipientId = chat.userId === userId ? chat.advisorId : chat.userId;
      if (recipientId) {
        io.to(`user:${recipientId}`).emit('notification', {
          type: 'new_message',
          chatId,
          message,
        });
      }

      await createAuditLog({
        actorId: userId,
        action: 'send_message',
        entityType: 'chat',
        entityId: chatId,
        metadata: { messageId: message.id },
      });
    });

    socket.on('typing', (data: { chatId: string; isTyping: boolean }) => {
      socket.to(`chat:${data.chatId}`).emit('user_typing', {
        userId,
        isTyping: data.isTyping,
      });
    });

    socket.on('disconnect', () => {
      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
        }
      }
    });
  });

  return io;
}

export function getUserSockets(userId: string): string[] {
  return Array.from(userSockets.get(userId) || []);
}

export function isUserOnline(userId: string): boolean {
  return userSockets.has(userId) && (userSockets.get(userId)?.size || 0) > 0;
}