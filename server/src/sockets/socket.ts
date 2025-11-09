import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from '../models/Message';
import Application from '../models/Application';
import { setUserSocket, removeUserSocket, sendNotification } from '../utils/notifications';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

interface SocketUser {
  userId: string;
  socketId: string;
}

const connectedUsers = new Map<string, string>(); // userId -> socketId

// 会話IDを生成
const generateConversationId = (userId1: string, userId2: string): string => {
  return [userId1, userId2].sort().join('_');
};

// Socket認証ミドルウェア
const authenticateSocket = (socket: Socket, next: any): void => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('認証トークンが提供されていません'));
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    (socket as any).userId = decoded.userId;
    next();
  } catch (error) {
    next(new Error('無効な認証トークンです'));
  }
};

export const setupSocketIO = (io: Server): void => {
  io.use(authenticateSocket);

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId;
    connectedUsers.set(userId, socket.id);
    setUserSocket(userId, socket.id);
    console.log(`User connected: ${userId} (socket: ${socket.id})`);

    // ユーザーをオンライン状態にする
    socket.broadcast.emit('user-online', { userId });

    // メッセージ送信
    socket.on('send-message', async (data: { receiverId: string; content: string }) => {
      try {
        const { receiverId, content } = data;

        // マッチング確認
        const application = await Application.findOne({
          $or: [
            { userId: userId, postId: { $exists: true } },
            { userId: receiverId, postId: { $exists: true } },
          ],
          status: 'accepted',
        });

        if (!application) {
          socket.emit('error', { message: 'マッチングが成立していません' });
          return;
        }

        const conversationId = generateConversationId(userId, receiverId);

        const message = new Message({
          conversationId,
          senderId: userId,
          receiverId,
          content,
        });

        await message.save();
        await message.populate('senderId', 'name email profileImage');
        await message.populate('receiverId', 'name email profileImage');

        // 受信者にメッセージを送信
        const receiverSocketId = connectedUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receive-message', message);
        }

        // 通知を送信
        await sendNotification(
          receiverId,
          'message',
          '新しいメッセージ',
          '新しいメッセージが届きました',
          message._id.toString(),
          'Message'
        );

        // 送信者にも確認を送信
        socket.emit('message-sent', message);
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'メッセージの送信に失敗しました' });
      }
    });

    // メッセージ既読
    socket.on('mark-read', async (data: { conversationId: string }) => {
      try {
        const { conversationId } = data;
        await Message.updateMany(
          {
            conversationId,
            receiverId: userId,
            read: false,
          },
          { read: true }
        );

        socket.emit('read-confirmed', { conversationId });
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    // 会話に参加
    socket.on('join-conversation', (conversationId: string) => {
      socket.join(conversationId);
    });

    // 会話から退出
    socket.on('leave-conversation', (conversationId: string) => {
      socket.leave(conversationId);
    });

    // 切断処理
    socket.on('disconnect', () => {
      connectedUsers.delete(userId);
      removeUserSocket(userId);
      socket.broadcast.emit('user-offline', { userId });
      console.log(`User disconnected: ${userId}`);
    });
  });
};
