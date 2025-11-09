import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Message from '../models/Message';
import Application from '../models/Application';
import { AuthRequest } from '../middleware/auth';

// 会話IDを生成（2つのユーザーIDをソートして結合）
const generateConversationId = (userId1: string, userId2: string): string => {
  return [userId1, userId2].sort().join('_');
};

export const getConversations = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId!;

    // ユーザーが参加している会話を取得
    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
    })
      .populate('senderId', 'name email profileImage')
      .populate('receiverId', 'name email profileImage')
      .sort({ createdAt: -1 });

    // 会話ごとにグループ化
    const conversationsMap = new Map<string, any>();

    messages.forEach((message) => {
      const otherUserId =
        message.senderId.toString() === userId
          ? message.receiverId.toString()
          : message.senderId.toString();
      const conversationId = generateConversationId(userId, otherUserId);

      if (!conversationsMap.has(conversationId)) {
        const otherUser =
          message.senderId.toString() === userId
            ? message.receiverId
            : message.senderId;
        conversationsMap.set(conversationId, {
          conversationId,
          otherUser,
          lastMessage: message,
          unreadCount: 0,
        });
      }

      const conversation = conversationsMap.get(conversationId)!;
      if (
        message.receiverId.toString() === userId &&
        !message.read &&
        message.createdAt > conversation.lastMessage.createdAt
      ) {
        conversation.unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values());

    res.json(conversations);
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getMessages = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { conversationId } = req.params;
    const userId = req.userId!;

    // 会話IDからユーザーIDを抽出
    const [userId1, userId2] = conversationId.split('_');
    if (userId !== userId1 && userId !== userId2) {
      res.status(403).json({ message: 'この会話にアクセスする権限がありません' });
      return;
    }

    // マッチング確認（Applicationでacceptedになっている必要がある）
    const application = await Application.findOne({
      $or: [
        { userId: userId1, postId: { $exists: true } },
        { userId: userId2, postId: { $exists: true } },
      ],
      status: 'accepted',
    });

    if (!application) {
      res.status(403).json({ message: 'マッチングが成立していません' });
      return;
    }

    const messages = await Message.find({ conversationId })
      .populate('senderId', 'name email profileImage')
      .populate('receiverId', 'name email profileImage')
      .sort({ createdAt: 1 });

    // 未読メッセージを既読に更新
    await Message.updateMany(
      {
        conversationId,
        receiverId: userId,
        read: false,
      },
      { read: true }
    );

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const createMessage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { receiverId, content } = req.body;
    const senderId = req.userId!;

    if (senderId === receiverId) {
      res.status(400).json({ message: '自分にメッセージを送信できません' });
      return;
    }

    // マッチング確認
    const application = await Application.findOne({
      $or: [
        { userId: senderId, postId: { $exists: true } },
        { userId: receiverId, postId: { $exists: true } },
      ],
      status: 'accepted',
    });

    if (!application) {
      res.status(403).json({ message: 'マッチングが成立していません' });
      return;
    }

    const conversationId = generateConversationId(senderId, receiverId);

    const message = new Message({
      conversationId,
      senderId,
      receiverId,
      content,
    });

    await message.save();
    await message.populate('senderId', 'name email profileImage');
    await message.populate('receiverId', 'name email profileImage');

    res.status(201).json(message);
  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const markAsRead = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { conversationId } = req.params;
    const userId = req.userId!;

    await Message.updateMany(
      {
        conversationId,
        receiverId: userId,
        read: false,
      },
      { read: true }
    );

    res.json({ message: 'メッセージを既読にしました' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

