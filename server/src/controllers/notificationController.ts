import { Request, Response } from 'express';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

export const getNotifications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId!;
    const { read, limit = 50 } = req.query;

    const query: any = { userId };
    if (read !== undefined) {
      query.read = read === 'true';
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const getUnreadCount = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId!;
    const count = await Notification.countDocuments({
      userId,
      read: false,
    });

    res.json({ count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const markAsRead = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    if (id === 'all') {
      await Notification.updateMany(
        { userId, read: false },
        { read: true }
      );
      res.json({ message: 'すべての通知を既読にしました' });
    } else {
      const notification = await Notification.findOne({
        _id: id,
        userId,
      });

      if (!notification) {
        res.status(404).json({ message: '通知が見つかりません' });
        return;
      }

      notification.read = true;
      await notification.save();
      res.json({ message: '通知を既読にしました' });
    }
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

export const deleteNotification = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const notification = await Notification.findOne({
      _id: id,
      userId,
    });

    if (!notification) {
      res.status(404).json({ message: '通知が見つかりません' });
      return;
    }

    await Notification.findByIdAndDelete(id);
    res.json({ message: '通知が削除されました' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ message: 'サーバーエラーが発生しました' });
  }
};

