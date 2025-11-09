import { Router } from 'express';
import { param } from 'express-validator';
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  deleteNotification,
} from '../controllers/notificationController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

const idValidation = [
  param('id').notEmpty().withMessage('IDが必要です'),
];

router.get('/', authMiddleware, getNotifications);
router.get('/unread-count', authMiddleware, getUnreadCount);
router.put('/:id/read', authMiddleware, idValidation, markAsRead);
router.delete('/:id', authMiddleware, idValidation, deleteNotification);

export default router;

