import Notification from '../models/Notification';
import { Server } from 'socket.io';

const connectedUsers = new Map<string, string>(); // userId -> socketId
let ioInstance: Server | null = null;

export const setIOInstance = (io: Server): void => {
  ioInstance = io;
};

export const setUserSocket = (userId: string, socketId: string): void => {
  connectedUsers.set(userId, socketId);
};

export const removeUserSocket = (userId: string): void => {
  connectedUsers.delete(userId);
};

export const getUserSocket = (userId: string): string | undefined => {
  return connectedUsers.get(userId);
};

export const createNotification = async (
  userId: string,
  type: 'application' | 'application_accepted' | 'application_rejected' | 'message' | 'review',
  title: string,
  message: string,
  relatedId?: string,
  relatedModel?: 'Post' | 'Application' | 'Message' | 'Review'
): Promise<void> => {
  const notification = new Notification({
    userId,
    type,
    title,
    message,
    relatedId,
    relatedModel,
  });

  await notification.save();
};

export const sendNotification = async (
  userId: string,
  type: 'application' | 'application_accepted' | 'application_rejected' | 'message' | 'review',
  title: string,
  message: string,
  relatedId?: string,
  relatedModel?: 'Post' | 'Application' | 'Message' | 'Review'
): Promise<void> => {
  // データベースに通知を保存
  await createNotification(userId, type, title, message, relatedId, relatedModel);

  // Socket.ioでリアルタイム通知を送信
  if (ioInstance) {
    const socketId = getUserSocket(userId);
    if (socketId) {
      ioInstance.to(socketId).emit('notification', {
        type,
        title,
        message,
        relatedId,
        relatedModel,
        createdAt: new Date(),
      });
    }
  }
};

